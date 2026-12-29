package Haleon.support;

import Haleon.account.Account;
import Haleon.account.AccountRepository;
import Haleon.account.AccountStatus;
import Haleon.account.AccountType;
import Haleon.auth.dto.LoginDto;
import Haleon.auth.role.RoleName;
import Haleon.auth.user.CreateUserRequest;
import Haleon.auth.user.User;
import Haleon.auth.user.UserAccountFactory;
import Haleon.auth.user.UserRepository;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.transaction.CashRequest;
import Haleon.transaction.TransactionCategory;
import Haleon.transaction.TransactionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.support.TransactionTemplate;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.atomic.AtomicLong;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Import(PostgresConfiguration.class)
public abstract class IntegrationTest {

    protected static final String PASSWORD = "correct-horse-1";
    private static final AtomicLong ACCOUNT_NUMBERS = new AtomicLong(700_000_000_000L);

    @Autowired
    protected MockMvc mockMvc;
    @Autowired
    protected ObjectMapper objectMapper;
    @Autowired
    protected UserRepository userRepository;
    @Autowired
    protected AccountRepository accountRepository;
    @Autowired
    protected TransactionService transactionService;
    @Autowired
    protected TransactionTemplate transactionTemplate;
    @Autowired
    private UserAccountFactory userAccountFactory;

    protected User createUser(RoleName role) {
        String email = UUID.randomUUID() + "@test.example";
        return transactionTemplate.execute(status -> userAccountFactory.create(new CreateUserRequest(
                "Test " + role.name().substring(5).toLowerCase(), email, PASSWORD, "9000000000",
                LocalDate.of(1990, 1, 1), "Pune", Set.of(role))));
    }

    protected User createCustomer() {
        return createUser(RoleName.ROLE_CUSTOMER);
    }

    protected Account createAccount(User owner, String balance) {
        Account account = new Account();
        account.setAccountNumber(String.valueOf(ACCOUNT_NUMBERS.incrementAndGet()));
        account.setOwner(owner);
        account.setAccountType(AccountType.SAVINGS);
        account.setStatus(AccountStatus.ACTIVE);
        account.setBalance(new BigDecimal("0.00"));
        account.setCurrency("INR");
        accountRepository.saveAndFlush(account);
        BigDecimal opening = new BigDecimal(balance);
        if (opening.signum() > 0) {
            transactionService.deposit(account.getId(),
                    new CashRequest(opening, TransactionCategory.CASH, "Opening"), newKey(), principal(createUser(
                            RoleName.ROLE_EMPLOYEE)));
        }
        return account;
    }

    protected void setStatus(Account account, AccountStatus status) {
        transactionTemplate.executeWithoutResult(transaction ->
                accountRepository.findById(account.getId()).orElseThrow().setStatus(status));
    }

    protected BigDecimal balanceOf(Account account) {
        return accountRepository.findById(account.getId()).orElseThrow().getBalance();
    }

    protected UserPrincipal principal(User user) {
        return new UserPrincipal(userRepository.findByEmail(user.getEmail()).orElseThrow());
    }

    protected String login(User user) throws Exception {
        return json(login(user.getEmail(), PASSWORD).andExpect(status().isOk()).andReturn()).get("token").asString();
    }

    protected ResultActions login(String email, String password) throws Exception {
        return mockMvc.perform(withBody(post("/auth/login"), new LoginDto(email, password)));
    }

    protected ResultActions getAs(String token, String path, Object... variables) throws Exception {
        return performAs(token, get(path, variables));
    }

    protected ResultActions performAs(String token, MockHttpServletRequestBuilder request) throws Exception {
        return mockMvc.perform(request.header(HttpHeaders.AUTHORIZATION, "Bearer " + token));
    }

    protected MockHttpServletRequestBuilder withBody(MockHttpServletRequestBuilder request, Object body) {
        return request.contentType(MediaType.APPLICATION_JSON).content(objectMapper.writeValueAsString(body));
    }

    protected JsonNode json(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString());
    }

    protected String newKey() {
        return UUID.randomUUID().toString();
    }
}
