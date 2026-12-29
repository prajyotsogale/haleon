package Haleon.statement;

import Haleon.account.Account;
import Haleon.auth.role.RoleName;
import Haleon.auth.user.User;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.BankingProperties;
import Haleon.support.IntegrationTest;
import Haleon.transaction.CashRequest;
import Haleon.transaction.TransactionCategory;
import Haleon.transaction.TransferRequest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class ReportingTest extends IntegrationTest {

    @Autowired
    private BankingProperties bankingProperties;

    private String token;
    private Account account;
    private LocalDate today;

    @BeforeEach
    void setUp() throws Exception {
        User owner = createCustomer();
        token = login(owner);
        today = LocalDate.now(bankingProperties.timeZone());
        account = createAccount(owner, "1000.00");
        Account savings = createAccount(owner, "0.00");
        UserPrincipal employee = principal(createUser(RoleName.ROLE_EMPLOYEE));
        transactionService.withdraw(account.getId(), cash("200.00", TransactionCategory.FOOD, "=HYPERLINK(1)"),
                newKey(), employee);
        transactionService.withdraw(account.getId(), cash("50.00", TransactionCategory.TRAVEL, "Taxi, airport"),
                newKey(), employee);
        transactionService.transfer(new TransferRequest(account.getId(), savings.getId(), null,
                new BigDecimal("300.00"), TransactionCategory.SAVINGS, null), newKey(), principal(owner));
    }

    @Test
    void statement_reconcilesOpeningAndClosingBalances() throws Exception {
        getAs(token, "/accounts/{id}/statement?from={from}&to={to}", account.getId(), today, today)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.openingBalance").value(0.00))
                .andExpect(jsonPath("$.totalCredits").value(1000.00))
                .andExpect(jsonPath("$.totalDebits").value(550.00))
                .andExpect(jsonPath("$.closingBalance").value(450.00))
                .andExpect(jsonPath("$.entries", hasSize(4)))
                .andExpect(jsonPath("$.entries[3].balanceAfter").value(450.00));
        assertThat(balanceOf(account)).isEqualByComparingTo("450.00");
    }

    @Test
    void statement_laterPeriod_startsFromThePreviousBalance() throws Exception {
        getAs(token, "/accounts/{id}/statement?from={from}&to={to}", account.getId(), today.plusDays(1),
                today.plusDays(2))
                .andExpect(jsonPath("$.openingBalance").value(450.00))
                .andExpect(jsonPath("$.closingBalance").value(450.00))
                .andExpect(jsonPath("$.entries", hasSize(0)));
    }

    @Test
    void statement_invalidPeriod_returns400() throws Exception {
        getAs(token, "/accounts/{id}/statement?from={from}&to={to}", account.getId(), today, today.minusDays(1))
                .andExpect(status().isBadRequest());
        getAs(token, "/accounts/{id}/statement?from={from}&to={to}", account.getId(), today.minusYears(2), today)
                .andExpect(status().isBadRequest());
    }

    @Test
    void statementCsv_neutralisesFormulas() throws Exception {
        String csv = getAs(token, "/accounts/{id}/statement/csv?from={from}&to={to}", account.getId(), today, today)
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();

        assertThat(csv).contains("\"'=HYPERLINK(1)\"").contains("\"Taxi, airport\"");
        assertThat(csv.lines()).hasSize(5);
    }

    @Test
    void cashFlow_excludesTransfersBetweenOwnAccounts() throws Exception {
        getAs(token, "/analytics/cash-flow")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.income.total").value(1000.00))
                .andExpect(jsonPath("$.spending.total").value(250.00))
                .andExpect(jsonPath("$.spending.previousTotal").value(0.00))
                .andExpect(jsonPath("$.spending.categories", hasSize(2)))
                .andExpect(jsonPath("$.spending.categories[0].category").value("FOOD"))
                .andExpect(jsonPath("$.spending.daily", hasSize(today.getDayOfMonth())))
                .andExpect(jsonPath("$.history", hasSize(6)));
    }

    @Test
    void cashFlow_nextMonth_comparesWithThisMonth() throws Exception {
        getAs(token, "/analytics/cash-flow?month={month}",
                YearMonth.from(today).plusMonths(1))
                .andExpect(jsonPath("$.spending.total").value(0.00))
                .andExpect(jsonPath("$.spending.previousTotal").value(250.00));
    }

    @Test
    void transactions_areFilteredAndPaginated() throws Exception {
        getAs(token, "/transactions?size=2")
                .andExpect(jsonPath("$.content", hasSize(2)))
                .andExpect(jsonPath("$.totalElements").value(4))
                .andExpect(jsonPath("$.totalPages").value(2));
        getAs(token, "/transactions?direction=DEBIT").andExpect(jsonPath("$.totalElements").value(2));
        getAs(token, "/transactions?direction=CREDIT").andExpect(jsonPath("$.totalElements").value(1));
        getAs(token, "/transactions?direction=INTERNAL").andExpect(jsonPath("$.totalElements").value(1));
        getAs(token, "/transactions?category=FOOD&type=WITHDRAWAL")
                .andExpect(jsonPath("$.totalElements").value(1));
        getAs(token, "/transactions?search=airport").andExpect(jsonPath("$.totalElements").value(1));
        getAs(token, "/transactions?search=%25").andExpect(jsonPath("$.totalElements").value(0));
        getAs(token, "/transactions?to={to}", today.minusDays(1)).andExpect(jsonPath("$.totalElements").value(0));
        getAs(token, "/transactions?from=yesterday").andExpect(status().isBadRequest());
    }

    private CashRequest cash(String amount, TransactionCategory category, String description) {
        return new CashRequest(new BigDecimal(amount), category, description);
    }
}
