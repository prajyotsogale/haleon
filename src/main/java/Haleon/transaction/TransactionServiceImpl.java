package Haleon.transaction;

import Haleon.account.Account;
import Haleon.account.AccountRepository;
import Haleon.account.AccountService;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.beneficiary.BeneficiaryService;
import Haleon.common.ApiException;
import Haleon.common.BankingProperties;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
@RequiredArgsConstructor
public class TransactionServiceImpl implements TransactionService {

    private final LedgerService ledgerService;
    private final TransactionRepository transactionRepository;
    private final AccountService accountService;
    private final AccountRepository accountRepository;
    private final BeneficiaryService beneficiaryService;
    private final BankingProperties bankingProperties;

    @Override
    public TransactionResponse transfer(TransferRequest request, String idempotencyKey, UserPrincipal initiator) {
        Integer userId = initiator.getId();
        Long sourceId = accountService.requireOwned(request.sourceAccountId(), userId).getId();
        Long destinationId = request.beneficiaryId() != null
                ? beneficiaryService.getDestinationAccountId(request.beneficiaryId(), userId)
                : accountService.requireOwned(request.destinationAccountId(), userId).getId();
        if (sourceId.equals(destinationId)) {
            throw ApiException.unprocessable("SAME_ACCOUNT", "Choose a different destination account");
        }
        Transaction transaction = execute(PostingCommand.of(TransactionType.TRANSFER, sourceId, destinationId,
                request.amount(), categoryOrDefault(request.category(), TransactionCategory.GENERAL),
                normalize(request.description()), idempotencyKey, initiator));
        return TransactionResponse.forCustomer(findDetailed(transaction.getId()), userId);
    }

    @Override
    public TransactionResponse deposit(Long accountId, CashRequest request, String idempotencyKey,
                                       UserPrincipal staff) {
        requireCustomerAccount(accountId, staff);
        return postCash(PostingCommand.of(TransactionType.DEPOSIT, null, accountId, request.amount(),
                categoryOrDefault(request.category(), TransactionCategory.CASH),
                normalize(request.description()), idempotencyKey, staff));
    }

    @Override
    public TransactionResponse withdraw(Long accountId, CashRequest request, String idempotencyKey,
                                        UserPrincipal staff) {
        requireCustomerAccount(accountId, staff);
        return postCash(PostingCommand.of(TransactionType.WITHDRAWAL, accountId, null, request.amount(),
                categoryOrDefault(request.category(), TransactionCategory.CASH),
                normalize(request.description()), idempotencyKey, staff));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<TransactionResponse> getTransactions(TransactionFilter filter, PageQuery pageQuery,
                                                             Integer userId) {
        Specification<Transaction> specification = TransactionSpecifications.visibleTo(userId)
                .and(TransactionSpecifications.matching(filter, bankingProperties.timeZone()));
        if (filter.direction() != null) {
            specification = specification.and(
                    TransactionSpecifications.withDirection(filter.direction(), userId));
        }
        if (filter.accountId() == null) {
            return PageResponse.of(transactionRepository.findAll(specification, pageQuery.newestFirst()),
                    transaction -> TransactionResponse.forCustomer(transaction, userId));
        }
        Account account = accountService.requireOwned(filter.accountId(), userId);
        return PageResponse.of(
                transactionRepository.findAll(
                        specification.and(TransactionSpecifications.involvingAccount(account.getId())),
                        pageQuery.newestFirst()),
                transaction -> TransactionResponse.forAccount(transaction, account));
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<TransactionResponse> searchAllTransactions(TransactionFilter filter, PageQuery pageQuery) {
        Specification<Transaction> specification =
                TransactionSpecifications.matching(filter, bankingProperties.timeZone());
        if (filter.accountId() != null) {
            specification = specification.and(TransactionSpecifications.involvingAccount(filter.accountId()));
        }
        return PageResponse.of(transactionRepository.findAll(specification, pageQuery.newestFirst()),
                TransactionResponse::forStaff);
    }

    @Override
    @Transactional(readOnly = true)
    public TransactionResponse getTransaction(Long id, Integer userId) {
        Specification<Transaction> visible = TransactionSpecifications.visibleTo(userId);
        return transactionRepository.findOne(visible.and((root, query, builder) -> builder.equal(root.get("id"), id)))
                .map(transaction -> TransactionResponse.forCustomer(transaction, userId))
                .orElseThrow(() -> ApiException.notFound("Transaction"));
    }

    private TransactionResponse postCash(PostingCommand command) {
        return TransactionResponse.forStaff(findDetailed(execute(command).getId()));
    }

    private Transaction execute(PostingCommand command) {
        Transaction transaction = ledgerService.findPrevious(command).orElseGet(() -> attempt(command));
        if (transaction.isFailed()) {
            throw new TransactionRejectedException(transaction.getFailureCode());
        }
        return transaction;
    }

    private Transaction attempt(PostingCommand command) {
        try {
            return postOrRecordFailure(command);
        } catch (DataIntegrityViolationException exception) {
            return ledgerService.findPrevious(command).orElseThrow(() -> exception);
        }
    }

    private Transaction postOrRecordFailure(PostingCommand command) {
        try {
            return ledgerService.post(command);
        } catch (TransactionRejectedException rejection) {
            return ledgerService.recordFailure(command, rejection.getFailureCode());
        }
    }

    private void requireCustomerAccount(Long accountId, UserPrincipal staff) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> ApiException.notFound("Account"));
        if (account.isOwnedBy(staff.getId())) {
            throw ApiException.forbidden("OWN_ACCOUNT", "Staff cannot process cash on their own accounts");
        }
    }

    private Transaction findDetailed(Long id) {
        return transactionRepository.findDetailedById(id).orElseThrow(() -> ApiException.notFound("Transaction"));
    }

    private TransactionCategory categoryOrDefault(TransactionCategory category, TransactionCategory fallback) {
        return category == null ? fallback : category;
    }

    private String normalize(String description) {
        return StringUtils.hasText(description) ? description.trim() : null;
    }
}
