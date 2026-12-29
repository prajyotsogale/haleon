package Haleon.account;

import Haleon.auth.user.User;
import Haleon.support.IntegrationTest;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AccountControllerTest extends IntegrationTest {

    @Test
    void openAccount_startsActiveAndEmpty() throws Exception {
        String token = login(createCustomer());

        performAs(token, withBody(post("/accounts"), Map.of("accountType", "CURRENT", "nickname", "Everyday")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.accountNumber", matchesPattern("[0-9]{12}")))
                .andExpect(jsonPath("$.status").value("ACTIVE"))
                .andExpect(jsonPath("$.balance").value(0.00))
                .andExpect(jsonPath("$.currency").value("INR"));

        getAs(token, "/accounts").andExpect(jsonPath("$", hasSize(1)));
        getAs(token, "/notifications/unread-count").andExpect(jsonPath("$.count").value(1));
    }

    @Test
    void openAccount_unknownType_returns400() throws Exception {
        performAs(login(createCustomer()), withBody(post("/accounts"), Map.of("accountType", "PLATINUM")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void openAccount_overTheLimit_returns422() throws Exception {
        User owner = createCustomer();
        for (int i = 0; i < 10; i++) {
            createAccount(owner, "0.00");
        }

        performAs(login(owner), withBody(post("/accounts"), Map.of("accountType", "SAVINGS")))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("ACCOUNT_LIMIT_REACHED"));
    }

    @Test
    void accounts_ofOtherCustomers_areNotFound() throws Exception {
        Account foreign = createAccount(createCustomer(), "50.00");
        String token = login(createCustomer());

        getAs(token, "/accounts/{id}", foreign.getId()).andExpect(status().isNotFound());
        getAs(token, "/transactions?accountId=" + foreign.getId()).andExpect(status().isNotFound());
        getAs(token, "/accounts/{id}/statement?from=2026-01-01&to=2026-01-31", foreign.getId())
                .andExpect(status().isNotFound());
        performAs(token, withBody(patch("/accounts/{id}", foreign.getId()), Map.of("nickname", "Mine")))
                .andExpect(status().isNotFound());
    }

    @Test
    void updateAccount_changesTheNicknameOnly() throws Exception {
        User owner = createCustomer();
        Account account = createAccount(owner, "50.00");

        performAs(login(owner), withBody(patch("/accounts/{id}", account.getId()),
                Map.of("nickname", "Holiday", "balance", 1_000_000)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nickname").value("Holiday"))
                .andExpect(jsonPath("$.balance").value(50.00));
    }
}
