package Haleon.transaction;

import Haleon.account.Account;
import Haleon.account.AccountStatus;
import Haleon.auth.user.User;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.web.servlet.ResultActions;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.stream.IntStream;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class TransferIntegrityTest extends IntegrationTest {

    @Autowired
    private TransactionRepository transactionRepository;
    @Autowired
    private JdbcTemplate jdbcTemplate;

    private User sender;
    private String token;
    private Account source;
    private Account destination;

    @BeforeEach
    void setUp() throws Exception {
        sender = createCustomer();
        token = login(sender);
        source = createAccount(sender, "1000.00");
        destination = createAccount(sender, "0.00");
    }

    @Test
    void transfer_movesMoneyBetweenAccounts() throws Exception {
        transfer(source, destination, "250.75", newKey())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("COMPLETED"))
                .andExpect(jsonPath("$.direction").value("INTERNAL"))
                .andExpect(jsonPath("$.reference").isNotEmpty());

        assertBalances("749.25", "250.75");
    }

    @Test
    void transfer_toBeneficiary_hidesSenderDetailsFromRecipient() throws Exception {
        User recipient = createCustomer();
        Account recipientAccount = createAccount(recipient, "0.00");
        String beneficiaryId = json(performAs(token, withBody(post("/beneficiaries"),
                Map.of("name", "Recipient", "accountNumber", recipientAccount.getAccountNumber())))
                .andExpect(status().isCreated()).andReturn()).get("id").asString();

        performAs(token, withBody(post("/transfers"), Map.of("sourceAccountId", source.getId(),
                "beneficiaryId", beneficiaryId, "amount", "100.00", "category", "FOOD"))
                .header("Idempotency-Key", newKey()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.direction").value("DEBIT"))
                .andExpect(jsonPath("$.balanceAfter").value(900.00));

        assertThat(balanceOf(recipientAccount)).isEqualByComparingTo("100.00");
        getAs(login(recipient), "/transactions")
                .andExpect(jsonPath("$.content[0].direction").value("CREDIT"))
                .andExpect(jsonPath("$.content[0].balanceAfter").value(100.00))
                .andExpect(jsonPath("$.content[0].source.accountId").doesNotExist())
                .andExpect(jsonPath("$.content[0].source.accountNumber").value(source.getMaskedNumber()));
    }

    @Test
    void transfer_insufficientFunds_changesNothingAndRecordsTheFailure() throws Exception {
        transfer(source, destination, "1000.01", newKey())
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_FUNDS"));

        assertBalances("1000.00", "0.00");
        getAs(token, "/transactions?status=FAILED")
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].failureCode").value("INSUFFICIENT_FUNDS"));
    }

    @Test
    void transfer_restrictedAccounts_areRejected() throws Exception {
        setStatus(source, AccountStatus.FROZEN);
        transfer(source, destination, "10.00", newKey())
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("SOURCE_ACCOUNT_RESTRICTED"));

        setStatus(source, AccountStatus.ACTIVE);
        setStatus(destination, AccountStatus.FROZEN);
        transfer(source, destination, "10.00", newKey())
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("DESTINATION_ACCOUNT_RESTRICTED"));

        assertBalances("1000.00", "0.00");
    }

    @Test
    void transfer_invalidRequests_areRejected() throws Exception {
        for (String amount : List.of("0", "-5", "0.001")) {
            transfer(source, destination, amount, newKey()).andExpect(status().isBadRequest());
        }
        transfer(source, source, "10.00", newKey())
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("SAME_ACCOUNT"));
        performAs(token, withBody(post("/transfers"), body(source, destination, "10.00")))
                .andExpect(status().isBadRequest());
        performAs(token, withBody(post("/transfers"), Map.of("sourceAccountId", source.getId(), "amount", "10.00"))
                .header("Idempotency-Key", newKey()))
                .andExpect(status().isBadRequest());

        assertBalances("1000.00", "0.00");
    }

    @Test
    void transfer_accountsAndBeneficiariesOfOthers_areNotFound() throws Exception {
        User other = createCustomer();
        Account foreign = createAccount(other, "500.00");

        transfer(foreign, destination, "10.00", newKey()).andExpect(status().isNotFound());
        transfer(source, foreign, "10.00", newKey()).andExpect(status().isNotFound());
        performAs(token, withBody(post("/transfers"),
                Map.of("sourceAccountId", source.getId(), "beneficiaryId", 999_999, "amount", "10.00"))
                .header("Idempotency-Key", newKey()))
                .andExpect(status().isNotFound());

        assertThat(balanceOf(foreign)).isEqualByComparingTo("500.00");
    }

    @Test
    void transfer_repeatedKey_returnsTheOriginalWithoutMovingMoneyAgain() throws Exception {
        String key = newKey();
        String first = json(transfer(source, destination, "100.00", key)
                .andExpect(status().isCreated()).andReturn()).get("reference").asString();
        String second = json(transfer(source, destination, "100.00", key)
                .andExpect(status().isCreated()).andReturn()).get("reference").asString();

        assertThat(second).isEqualTo(first);
        assertBalances("900.00", "100.00");
    }

    @Test
    void transfer_keyReusedForDifferentRequest_returns409() throws Exception {
        String key = newKey();
        transfer(source, destination, "100.00", key).andExpect(status().isCreated());

        transfer(source, destination, "200.00", key)
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("IDEMPOTENCY_KEY_REUSED"));

        assertBalances("900.00", "100.00");
    }

    @Test
    void transfer_repeatedKeyAfterFailure_repeatsTheFailure() throws Exception {
        String key = newKey();
        transfer(source, destination, "5000.00", key).andExpect(status().isUnprocessableContent());

        transfer(source, destination, "5000.00", key)
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_FUNDS"));

        assertThat(transactionRepository.findByInitiatedByAndIdempotencyKey(sender.getId(), key)).isPresent();
    }

    @Test
    void concurrentTransfers_neverOverdrawTheAccount() throws Exception {
        UserPrincipal principal = principal(sender);
        List<Boolean> outcomes = runConcurrently(IntStream.range(0, 20)
                .mapToObj(i -> attempt(source, destination, "100.00", newKey(), principal))
                .toList());

        assertThat(outcomes).filteredOn(succeeded -> succeeded).hasSize(10);
        assertBalances("0.00", "1000.00");
    }

    @Test
    void concurrentDuplicates_postOnce() throws Exception {
        UserPrincipal principal = principal(sender);
        String key = newKey();
        List<Boolean> outcomes = runConcurrently(IntStream.range(0, 10)
                .mapToObj(i -> attempt(source, destination, "100.00", key, principal))
                .toList());

        assertThat(outcomes).containsOnly(true);
        assertBalances("900.00", "100.00");
    }

    @Test
    void opposingTransfersAndFailures_doNotDeadlock() throws Exception {
        UserPrincipal principal = principal(sender);
        Account other = createAccount(sender, "1000.00");
        List<Callable<Boolean>> tasks = new ArrayList<>();
        for (int i = 0; i < 12; i++) {
            tasks.add(attempt(source, other, "10.00", newKey(), principal));
            tasks.add(attempt(other, source, "10.00", newKey(), principal));
            tasks.add(attempt(other, source, "99999.00", newKey(), principal));
        }

        List<Boolean> outcomes = runConcurrently(tasks);

        assertThat(outcomes).filteredOn(succeeded -> succeeded).hasSize(24);
        assertThat(balanceOf(source)).isEqualByComparingTo("1000.00");
        assertThat(balanceOf(other)).isEqualByComparingTo("1000.00");
    }

    @Test
    void failureWhilePosting_rollsBackEveryChange() {
        jdbcTemplate.execute("ALTER TABLE notifications ADD CONSTRAINT reject_all CHECK (false) NOT VALID");
        try {
            assertThatThrownBy(() -> attempt(source, destination, "100.00", newKey(), principal(sender)).call())
                    .isInstanceOf(Exception.class);
        } finally {
            jdbcTemplate.execute("ALTER TABLE notifications DROP CONSTRAINT reject_all");
        }
        assertBalances("1000.00", "0.00");
    }

    @Test
    void transactionHistory_cannotBeRewritten() throws Exception {
        transfer(source, destination, "100.00", newKey()).andExpect(status().isCreated());

        assertThatThrownBy(() -> jdbcTemplate.update("UPDATE transactions SET amount = 1 WHERE source_account_id = ?",
                source.getId())).hasMessageContaining("immutable");
        assertThatThrownBy(() -> jdbcTemplate.update("DELETE FROM transactions WHERE source_account_id = ?",
                source.getId())).hasMessageContaining("immutable");
    }

    private Callable<Boolean> attempt(Account from, Account to, String amount, String key, UserPrincipal principal) {
        return () -> {
            try {
                transactionService.transfer(new TransferRequest(from.getId(), to.getId(), null,
                        new BigDecimal(amount), null, null), key, principal);
                return true;
            } catch (TransactionRejectedException rejection) {
                return false;
            }
        };
    }

    private List<Boolean> runConcurrently(List<Callable<Boolean>> tasks) throws Exception {
        CountDownLatch start = new CountDownLatch(1);
        try (ExecutorService executor = Executors.newFixedThreadPool(tasks.size())) {
            List<Future<Boolean>> futures = tasks.stream()
                    .map(task -> executor.submit(() -> {
                        start.await();
                        return task.call();
                    }))
                    .toList();
            start.countDown();
            List<Boolean> outcomes = new ArrayList<>();
            for (Future<Boolean> future : futures) {
                outcomes.add(future.get(30, TimeUnit.SECONDS));
            }
            return outcomes;
        }
    }

    private ResultActions transfer(Account from, Account to, String amount, String key) throws Exception {
        return performAs(token, withBody(post("/transfers"), body(from, to, amount)).header("Idempotency-Key", key));
    }

    private Map<String, Object> body(Account from, Account to, String amount) {
        return new HashMap<>(Map.of("sourceAccountId", from.getId(), "destinationAccountId", to.getId(),
                "amount", amount));
    }

    private void assertBalances(String expectedSource, String expectedDestination) {
        assertThat(balanceOf(source)).isEqualByComparingTo(expectedSource);
        assertThat(balanceOf(destination)).isEqualByComparingTo(expectedDestination);
    }
}
