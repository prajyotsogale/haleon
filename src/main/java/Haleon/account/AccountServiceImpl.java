package Haleon.account;

import Haleon.audit.AuditAction;
import Haleon.audit.AuditEvent;
import Haleon.audit.AuditService;
import Haleon.auth.user.UserRepository;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.ApiException;
import Haleon.common.BankingProperties;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;
import Haleon.common.Specifications;
import Haleon.notification.NotificationService;
import Haleon.notification.NotificationType;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AccountServiceImpl implements AccountService {

    private static final String ENTITY = "ACCOUNT";
    private static final int MAX_OPEN_ACCOUNTS = 10;

    private final AccountRepository accountRepository;
    private final AccountNumberGenerator accountNumberGenerator;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;
    private final BankingProperties bankingProperties;

    @Override
    @Transactional(readOnly = true)
    public List<AccountResponse> getAccounts(Integer ownerId) {
        return accountRepository.findByOwnerIdOrderByCreatedAtAscIdAsc(ownerId).stream()
                .map(AccountResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public AccountResponse getAccount(Long id, Integer ownerId) {
        return AccountResponse.from(requireOwned(id, ownerId));
    }

    @Override
    @Transactional(readOnly = true)
    public Account requireOwned(Long id, Integer ownerId) {
        return accountRepository.findById(id)
                .filter(account -> account.isOwnedBy(ownerId))
                .orElseThrow(() -> ApiException.notFound("Account"));
    }

    @Override
    @Transactional
    public AccountResponse openAccount(OpenAccountRequest request, UserPrincipal owner) {
        if (accountRepository.countByOwnerIdAndStatusNot(owner.getId(), AccountStatus.CLOSED) >= MAX_OPEN_ACCOUNTS) {
            throw ApiException.unprocessable("ACCOUNT_LIMIT_REACHED",
                    "You can hold up to " + MAX_OPEN_ACCOUNTS + " open accounts");
        }
        Account account = new Account();
        account.setAccountNumber(accountNumberGenerator.next());
        account.setOwner(userRepository.getReferenceById(owner.getId()));
        account.setAccountType(request.accountType());
        account.setStatus(AccountStatus.ACTIVE);
        account.setNickname(normalizeNickname(request.nickname()));
        account.setBalance(BigDecimal.ZERO.setScale(2));
        account.setCurrency(bankingProperties.currency());
        accountRepository.saveAndFlush(account);

        auditService.record(AuditEvent.success(AuditAction.ACCOUNT_OPENED, owner.getId(), owner.getUsername())
                .on(ENTITY, account.getId())
                .withDetails(account.getAccountType() + " account " + account.getMaskedNumber()));
        notificationService.notify(owner.getId(), NotificationType.ACCOUNT, "Account opened",
                "Your new %s account %s is ready to use.".formatted(
                        account.getAccountType().name().toLowerCase(), account.getMaskedNumber()));
        return AccountResponse.from(account);
    }

    @Override
    @Transactional
    public AccountResponse updateAccount(Long id, UpdateAccountRequest request, Integer ownerId) {
        Account account = lock(id);
        if (!account.isOwnedBy(ownerId)) {
            throw ApiException.notFound("Account");
        }
        account.setNickname(normalizeNickname(request.nickname()));
        return AccountResponse.from(account);
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AccountResponse> searchAccounts(AccountFilter filter, PageQuery pageQuery) {
        return PageResponse.of(
                accountRepository.findAll(matching(filter), pageQuery.newestFirst()),
                AccountResponse::from
        );
    }

    @Override
    @Transactional
    public AccountResponse changeStatus(Long id, UpdateAccountStatusRequest request, UserPrincipal actor) {
        Account account = lock(id);
        AccountStatus current = account.getStatus();
        AccountStatus requested = request.status();
        if (account.isOwnedBy(actor.getId())) {
            throw ApiException.forbidden("OWN_ACCOUNT", "Staff cannot administer their own accounts");
        }
        if (current == AccountStatus.CLOSED) {
            throw ApiException.unprocessable("ACCOUNT_CLOSED", "A closed account cannot be reopened");
        }
        if (requested == AccountStatus.CLOSED) {
            requireClosable(account, actor);
        }
        account.setStatus(requested);

        auditService.record(AuditEvent.success(AuditAction.ACCOUNT_STATUS_CHANGED, actor.getId(), actor.getUsername())
                .on(ENTITY, id)
                .withDetails("%s to %s: %s".formatted(current, requested, request.reason().trim())));
        notificationService.notify(account.getOwner().getId(), NotificationType.ACCOUNT, "Account status changed",
                "Your account %s is now %s.".formatted(
                        account.getMaskedNumber(), requested.name().toLowerCase()));
        return AccountResponse.from(account);
    }

    private void requireClosable(Account account, UserPrincipal actor) {
        if (!actor.isAdmin()) {
            throw ApiException.forbidden("ACCESS_DENIED", "Only administrators can close accounts");
        }
        if (account.getBalance().signum() != 0) {
            throw ApiException.unprocessable("BALANCE_NOT_ZERO", "The balance must be zero before closing an account");
        }
    }

    private Account lock(Long id) {
        return accountRepository.findAllByIdForUpdate(List.of(id)).stream()
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("Account"));
    }

    private String normalizeNickname(String nickname) {
        return StringUtils.hasText(nickname) ? nickname.trim() : null;
    }

    private Specification<Account> matching(AccountFilter filter) {
        Specification<Account> specification = Specifications.always();
        if (StringUtils.hasText(filter.search())) {
            specification = specification.and((root, query, builder) -> builder.or(
                    Specifications.containsIgnoreCase(builder, root.get("accountNumber"), filter.search()),
                    Specifications.containsIgnoreCase(builder, root.get("owner").get("name"), filter.search()),
                    Specifications.containsIgnoreCase(builder, root.get("owner").get("email"), filter.search())));
        }
        if (filter.accountType() != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("accountType"), filter.accountType()));
        }
        if (filter.status() != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("status"), filter.status()));
        }
        if (filter.ownerId() != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("owner").get("id"), filter.ownerId()));
        }
        return specification;
    }
}
