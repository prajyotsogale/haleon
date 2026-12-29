package Haleon.admin;

import Haleon.account.Account;
import Haleon.auth.role.RoleName;
import Haleon.auth.user.User;
import Haleon.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AdminControllerTest extends IntegrationTest {

    private User customer;
    private Account account;
    private String employeeToken;
    private String adminToken;

    @BeforeEach
    void setUp() throws Exception {
        customer = createCustomer();
        account = createAccount(customer, "100.00");
        employeeToken = login(createUser(RoleName.ROLE_EMPLOYEE));
        adminToken = login(createUser(RoleName.ROLE_ADMIN));
    }

    @Test
    void adminEndpoints_rejectCustomersAndAnonymousUsers() throws Exception {
        String customerToken = login(customer);
        for (String path : new String[]{"/admin/overview", "/admin/accounts", "/admin/transactions",
                "/admin/audit-logs"}) {
            getAs(customerToken, path).andExpect(status().isForbidden());
            mockMvc.perform(get(path)).andExpect(status().isUnauthorized());
        }
        cash(customerToken, "deposits", "10.00").andExpect(status().isForbidden());
    }

    @Test
    void employee_canProcessCash() throws Exception {
        cash(employeeToken, "deposits", "50.00").andExpect(status().isCreated());
        cash(employeeToken, "withdrawals", "120.00").andExpect(status().isCreated());
        cash(employeeToken, "withdrawals", "30.01")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("INSUFFICIENT_FUNDS"));

        assertThat(balanceOf(account)).isEqualByComparingTo("30.00");
    }

    @Test
    void employee_canFreezeButNotCloseAccounts() throws Exception {
        changeStatus(employeeToken, "FROZEN").andExpect(status().isOk());
        cash(employeeToken, "deposits", "50.00").andExpect(status().isUnprocessableContent());
        changeStatus(employeeToken, "CLOSED").andExpect(status().isForbidden());
    }

    @Test
    void admin_closesOnlyEmptyAccountsAndForGood() throws Exception {
        changeStatus(adminToken, "CLOSED")
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("BALANCE_NOT_ZERO"));
        cash(employeeToken, "withdrawals", "100.00").andExpect(status().isCreated());
        changeStatus(adminToken, "CLOSED").andExpect(status().isOk());
        changeStatus(adminToken, "ACTIVE").andExpect(status().isUnprocessableContent());
    }

    @Test
    void auditLog_isForAdministratorsAndRecordsTheReason() throws Exception {
        changeStatus(employeeToken, "FROZEN").andExpect(status().isOk());

        getAs(employeeToken, "/admin/audit-logs").andExpect(status().isForbidden());
        getAs(adminToken, "/admin/audit-logs?action=ACCOUNT_STATUS_CHANGED")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[0].entityId").value(account.getId().toString()))
                .andExpect(jsonPath("$.content[0].details").value("ACTIVE to FROZEN: Reported stolen"));
    }

    @Test
    void searches_findCustomersAccountsAndTransactions() throws Exception {
        getAs(employeeToken, "/admin/accounts?search=" + customer.getEmail())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].accountNumber").value(account.getAccountNumber()));
        getAs(employeeToken, "/admin/transactions?accountId=" + account.getId())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].destination.accountNumber").value(account.getAccountNumber()));
        getAs(employeeToken, "/admin/overview")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.currency").value("INR"));
    }

    private ResultActions cash(String token, String operation, String amount) throws Exception {
        return performAs(token, withBody(post("/admin/accounts/{id}/" + operation, account.getId()),
                Map.of("amount", amount)).header("Idempotency-Key", newKey()));
    }

    private ResultActions changeStatus(String token, String status) throws Exception {
        return performAs(token, withBody(patch("/admin/accounts/{id}/status", account.getId()),
                Map.of("status", status, "reason", "Reported stolen")));
    }
}
