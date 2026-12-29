package Haleon.beneficiary;

import Haleon.account.Account;
import Haleon.auth.user.User;
import Haleon.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.ResultActions;

import java.util.Map;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class BeneficiaryControllerTest extends IntegrationTest {

    private User owner;
    private String token;
    private Account payee;

    @BeforeEach
    void setUp() throws Exception {
        owner = createCustomer();
        token = login(owner);
        payee = createAccount(createCustomer(), "0.00");
    }

    @Test
    void beneficiary_canBeAddedUpdatedAndRemoved() throws Exception {
        long id = json(add(payee.getAccountNumber()).andExpect(status().isCreated()).andReturn()).get("id").asLong();

        performAs(token, withBody(put("/beneficiaries/{id}", id), Map.of("name", "Renamed", "nickname", "Ren")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Renamed"));
        performAs(token, delete("/beneficiaries/{id}", id)).andExpect(status().isNoContent());
        getAs(token, "/beneficiaries").andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    void beneficiary_invalidAccounts_areRejected() throws Exception {
        add("123").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("accountNumber"));
        add("000000000000").andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("UNKNOWN_ACCOUNT"));
        add(createAccount(owner, "0.00").getAccountNumber()).andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("OWN_ACCOUNT"));
    }

    @Test
    void beneficiary_duplicate_returns409() throws Exception {
        add(payee.getAccountNumber()).andExpect(status().isCreated());

        add(payee.getAccountNumber()).andExpect(status().isConflict());
    }

    @Test
    void beneficiary_ofAnotherCustomer_isNotFound() throws Exception {
        long id = json(add(payee.getAccountNumber()).andReturn()).get("id").asLong();
        String intruder = login(createCustomer());

        performAs(intruder, withBody(put("/beneficiaries/{id}", id), Map.of("name", "Hijacked")))
                .andExpect(status().isNotFound());
        performAs(intruder, delete("/beneficiaries/{id}", id)).andExpect(status().isNotFound());
        getAs(intruder, "/beneficiaries").andExpect(jsonPath("$", hasSize(0)));
    }

    private ResultActions add(String accountNumber) throws Exception {
        return performAs(token, withBody(post("/beneficiaries"),
                Map.of("name", "Payee", "accountNumber", accountNumber)));
    }
}
