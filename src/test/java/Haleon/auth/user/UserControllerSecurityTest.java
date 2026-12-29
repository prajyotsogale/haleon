package Haleon.auth.user;

import Haleon.auth.role.RoleName;
import Haleon.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UserControllerSecurityTest extends IntegrationTest {

    private static final Map<String, Object> NAME_PATCH = Map.of("name", "Patched");

    private User admin;
    private User customer;
    private String adminToken;
    private String employeeToken;
    private String customerToken;

    @BeforeEach
    void setUp() throws Exception {
        admin = createUser(RoleName.ROLE_ADMIN);
        customer = createCustomer();
        adminToken = login(admin);
        employeeToken = login(createUser(RoleName.ROLE_EMPLOYEE));
        customerToken = login(customer);
    }

    @Test
    void userEndpoints_unauthenticated_return401() throws Exception {
        mockMvc.perform(get("/users")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/users/{id}", customer.getId())).andExpect(status().isUnauthorized());
        mockMvc.perform(withBody(post("/users"), newUser())).andExpect(status().isUnauthorized());
        mockMvc.perform(withBody(patch("/users/{id}", customer.getId()), NAME_PATCH))
                .andExpect(status().isUnauthorized());
        mockMvc.perform(delete("/users/{id}", customer.getId())).andExpect(status().isUnauthorized());
    }

    @Test
    void userEndpoints_asCustomer_return403() throws Exception {
        getAs(customerToken, "/users").andExpect(status().isForbidden());
        getAs(customerToken, "/users/{id}", customer.getId()).andExpect(status().isForbidden());
        performAs(customerToken, withBody(post("/users"), newUser())).andExpect(status().isForbidden());
        performAs(customerToken, withBody(patch("/users/{id}", customer.getId()), NAME_PATCH))
                .andExpect(status().isForbidden());
        performAs(customerToken, delete("/users/{id}", customer.getId())).andExpect(status().isForbidden());
    }

    @Test
    void employee_canViewButNotAdministerUsers() throws Exception {
        getAs(employeeToken, "/users").andExpect(status().isOk());
        getAs(employeeToken, "/users/{id}", customer.getId()).andExpect(status().isOk());
        performAs(employeeToken, withBody(put("/users/{id}/roles", customer.getId()),
                Map.of("roles", List.of("ROLE_ADMIN")))).andExpect(status().isForbidden());
        performAs(employeeToken, withBody(patch("/users/{id}/status", customer.getId()), Map.of("enabled", false)))
                .andExpect(status().isForbidden());
    }

    @Test
    void userResponses_neverContainThePassword() throws Exception {
        getAs(adminToken, "/users/{id}", customer.getId())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    void searchUsers_filtersAndPaginates() throws Exception {
        performAs(adminToken, get("/users").param("search", customer.getEmail()).param("role", "ROLE_CUSTOMER"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].id").value(customer.getId()));
        performAs(adminToken, get("/users").param("size", "1000")).andExpect(status().isBadRequest());
    }

    @Test
    void createUser_asAdmin_returns201() throws Exception {
        performAs(adminToken, withBody(post("/users"), newUser()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.roles[0]").value("ROLE_EMPLOYEE"));
    }

    @Test
    void updateUser_asAdmin_ignoresFieldsOutsideTheContract() throws Exception {
        performAs(adminToken, withBody(patch("/users/{id}", customer.getId()),
                Map.of("name", "Patched", "password", "plain-text-1")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Patched"));

        login(customer.getEmail(), PASSWORD).andExpect(status().isOk());
    }

    @Test
    void deleteUser_deactivatesAndEndsSessions() throws Exception {
        performAs(adminToken, delete("/users/{id}", customer.getId())).andExpect(status().isNoContent());

        getAs(customerToken, "/users/me").andExpect(status().isUnauthorized());
        getAs(adminToken, "/users/{id}", customer.getId())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(false));
    }

    @Test
    void changeRoles_takesEffectImmediately() throws Exception {
        performAs(adminToken, withBody(put("/users/{id}/roles", customer.getId()),
                Map.of("roles", List.of("ROLE_CUSTOMER", "ROLE_EMPLOYEE")))).andExpect(status().isOk());

        getAs(customerToken, "/users").andExpect(status().isOk());
    }

    @Test
    void administrators_cannotChangeThemselves() throws Exception {
        performAs(adminToken, withBody(patch("/users/{id}/status", admin.getId()), Map.of("enabled", false)))
                .andExpect(status().isUnprocessableContent());
        performAs(adminToken, withBody(put("/users/{id}/roles", admin.getId()),
                Map.of("roles", List.of("ROLE_CUSTOMER")))).andExpect(status().isUnprocessableContent());
    }

    @Test
    void profile_canBeUpdatedByItsOwner() throws Exception {
        performAs(customerToken, withBody(patch("/users/me"), Map.of("phoneNumber", "+919812345678")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.phoneNumber").value("+919812345678"));
        performAs(customerToken, withBody(request(HttpMethod.PATCH, "/users/me"), Map.of("phoneNumber", "abc")))
                .andExpect(status().isBadRequest());
    }

    @Test
    void loginHistory_showsOwnSignIns() throws Exception {
        getAs(customerToken, "/users/me/login-history")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(1))
                .andExpect(jsonPath("$.content[0].outcome").value("SUCCESS"));
    }

    private Map<String, Object> newUser() {
        return Map.of("name", "New Employee", "email", UUID.randomUUID() + "@test.example", "password", PASSWORD,
                "phoneNumber", "9999999999", "dob", "1990-01-01", "roles", List.of("ROLE_EMPLOYEE"));
    }
}
