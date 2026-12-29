package Haleon.transaction;

import Haleon.account.Account;
import Haleon.account.AccountRepository;
import Haleon.account.AccountService;
import Haleon.auth.user.User;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.beneficiary.BeneficiaryService;
import Haleon.common.ApiException;
import Haleon.common.BankingProperties;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.dao.DataIntegrityViolationException;

import java.math.BigDecimal;
import java.time.ZoneOffset;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceImplTest {

    private static final TransferRequest REQUEST =
            new TransferRequest(1L, 2L, null, new BigDecimal("10.00"), null, "  Lunch  ");

    @Mock
    private LedgerService ledgerService;
    @Mock
    private TransactionRepository transactionRepository;
    @Mock
    private AccountService accountService;
    @Mock
    private AccountRepository accountRepository;
    @Mock
    private BeneficiaryService beneficiaryService;

    private TransactionServiceImpl transactionService;
    private UserPrincipal customer;

    @BeforeEach
    void setUp() {
        transactionService = new TransactionServiceImpl(ledgerService, transactionRepository, accountService,
                accountRepository, beneficiaryService, new BankingProperties("INR", ZoneOffset.UTC));
        User user = new User();
        user.setId(7);
        user.setEmail("customer@test.example");
        customer = new UserPrincipal(user);
        Account source = account(1L, user);
        Account destination = account(2L, user);
        lenient().when(accountService.requireOwned(1L, 7)).thenReturn(source);
        lenient().when(accountService.requireOwned(2L, 7)).thenReturn(destination);
        lenient().when(accountRepository.findById(1L)).thenReturn(Optional.of(source));
    }

    @Test
    void transfer_rejectedPosting_isRecordedAsFailed() {
        when(ledgerService.findPrevious(any())).thenReturn(Optional.empty());
        when(ledgerService.post(any())).thenThrow(new TransactionRejectedException(FailureCode.INSUFFICIENT_FUNDS));
        when(ledgerService.recordFailure(any(), eq(FailureCode.INSUFFICIENT_FUNDS)))
                .thenReturn(transaction(TransactionStatus.FAILED));

        assertThatThrownBy(() -> transactionService.transfer(REQUEST, "key-12345", customer))
                .isInstanceOf(TransactionRejectedException.class);
    }

    @Test
    void transfer_lostRaceOnTheSameKey_returnsTheWinner() {
        Transaction winner = transaction(TransactionStatus.COMPLETED);
        when(ledgerService.findPrevious(any())).thenReturn(Optional.empty(), Optional.of(winner));
        when(ledgerService.post(any())).thenThrow(new DataIntegrityViolationException("duplicate key"));
        when(transactionRepository.findDetailedById(winner.getId())).thenReturn(Optional.of(winner));

        TransactionResponse response = transactionService.transfer(REQUEST, "key-12345", customer);

        assertThat(response.reference()).isEqualTo(winner.getReference());
    }

    @Test
    void deposit_intoOwnAccount_isForbiddenForStaff() {
        CashRequest request = new CashRequest(new BigDecimal("10.00"), null, null);

        assertThatThrownBy(() -> transactionService.deposit(1L, request, "key-12345", customer))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("own accounts");

        verifyNoInteractions(ledgerService);
    }

    private Account account(Long id, User owner) {
        Account account = new Account();
        account.setId(id);
        account.setOwner(owner);
        account.setAccountNumber("50000000000" + id);
        return account;
    }

    private Transaction transaction(TransactionStatus status) {
        return Transaction.builder()
                .id(5L)
                .reference("HLNTEST")
                .status(status)
                .failureCode(status == TransactionStatus.FAILED ? FailureCode.INSUFFICIENT_FUNDS : null)
                .build();
    }
}
