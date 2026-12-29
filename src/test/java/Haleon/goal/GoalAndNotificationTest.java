package Haleon.goal;

import Haleon.account.Account;
import Haleon.auth.user.User;
import Haleon.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class GoalAndNotificationTest extends IntegrationTest {

    private String token;
    private Account account;

    @BeforeEach
    void setUp() throws Exception {
        User owner = createCustomer();
        token = login(owner);
        account = createAccount(owner, "1000.00");
    }

    @Test
    void goals_cannotReserveMoreThanTheBalance() throws Exception {
        performAs(token, withBody(post("/goals"), goal("700.00", "5000.00"))).andExpect(status().isCreated());

        performAs(token, withBody(post("/goals"), goal("400.00", "5000.00")))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.code").value("ALLOCATION_EXCEEDS_BALANCE"));
        performAs(token, withBody(post("/goals"), goal("300.00", "5000.00"))).andExpect(status().isCreated());
    }

    @Test
    void goal_savedAmountAboveTarget_returns400() throws Exception {
        performAs(token, withBody(post("/goals"), goal("200.00", "100.00"))).andExpect(status().isBadRequest());
    }

    @Test
    void goal_canBeUpdatedAndDeletedByItsOwnerOnly() throws Exception {
        long id = json(performAs(token, withBody(post("/goals"), goal("100.00", "500.00"))).andReturn())
                .get("id").asLong();
        String intruder = login(createCustomer());

        performAs(intruder, delete("/goals/{id}", id)).andExpect(status().isNotFound());
        performAs(token, withBody(put("/goals/{id}", id), goal("1000.00", "2000.00")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.savedAmount").value(1000.00));
        performAs(token, delete("/goals/{id}", id)).andExpect(status().isNoContent());
    }

    @Test
    void notifications_canBeReadByTheirOwnerOnly() throws Exception {
        long id = json(getAs(token, "/notifications")
                .andExpect(jsonPath("$.content[0].title").value("Money received"))
                .andReturn()).get("content").get(0).get("id").asLong();

        performAs(login(createCustomer()), post("/notifications/{id}/read", id)).andExpect(status().isNotFound());
        performAs(token, post("/notifications/{id}/read", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.read").value(true));
        getAs(token, "/notifications?unreadOnly=true").andExpect(jsonPath("$.totalElements").value(0));
    }

    @Test
    void notifications_canAllBeMarkedRead() throws Exception {
        getAs(token, "/notifications/unread-count").andExpect(jsonPath("$.count").value(1));

        performAs(token, post("/notifications/read-all")).andExpect(status().isNoContent());

        getAs(token, "/notifications/unread-count").andExpect(jsonPath("$.count").value(0));
    }

    private Map<String, Object> goal(String saved, String target) {
        return Map.of("name", "Laptop", "icon", "LAPTOP", "accountId", account.getId(),
                "savedAmount", saved, "targetAmount", target);
    }
}
