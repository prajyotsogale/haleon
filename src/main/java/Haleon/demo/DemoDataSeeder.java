package Haleon.demo;

import Haleon.account.Account;
import Haleon.account.AccountRepository;
import Haleon.account.AccountStatus;
import Haleon.account.AccountType;
import Haleon.auth.role.RoleName;
import Haleon.auth.user.CreateUserRequest;
import Haleon.auth.user.User;
import Haleon.auth.user.UserAccountFactory;
import Haleon.auth.user.UserRepository;
import Haleon.beneficiary.Beneficiary;
import Haleon.beneficiary.BeneficiaryRepository;
import Haleon.common.BankingProperties;
import Haleon.demo.DemoLedger.Entry;
import Haleon.goal.Goal;
import Haleon.goal.GoalIcon;
import Haleon.goal.GoalRepository;
import Haleon.notification.NotificationService;
import Haleon.notification.NotificationType;
import Haleon.transaction.TransactionCategory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.YearMonth;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.Set;
import java.util.UUID;

@Slf4j
@Component
@Profile("demo")
@RequiredArgsConstructor
class DemoDataSeeder implements ApplicationRunner {

    private static final String DOMAIN = "@haleon.example";
    private static final int MONTHS = 6;
    private static final long SEED = 20_260_101L;

    private final UserAccountFactory userAccountFactory;
    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final BeneficiaryRepository beneficiaryRepository;
    private final GoalRepository goalRepository;
    private final NotificationService notificationService;
    private final DemoLedger demoLedger;
    private final BankingProperties bankingProperties;

    @Value("${demo.password}")
    private String demoPassword;

    private record Merchant(Account account, TransactionCategory category, int minimum, int maximum,
                            int paymentsPerMonth, String description) {
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (userRepository.existsByEmail("customer" + DOMAIN)) {
            return;
        }
        createUser("Dev Kapoor", "admin", demoPassword, RoleName.ROLE_ADMIN);
        createUser("Isha Verma", "employee", demoPassword, RoleName.ROLE_EMPLOYEE);
        User customer = createUser("Ananya Sharma", "customer", demoPassword, RoleName.ROLE_CUSTOMER);

        Account everyday = createAccount(customer, AccountType.CURRENT, "Everyday");
        Account savings = createAccount(customer, AccountType.SAVINGS, "Rainy day");
        List<Account> friends = List.of(
                createPayee("Rohan Mehta", "rohan"),
                createPayee("Priya Nair", "priya"),
                createPayee("Kabir Singh", "kabir"),
                createPayee("Meera Iyer", "meera"));
        Account employer = createPayee("Northstar Technologies", "northstar");
        List<Merchant> merchants = List.of(
                new Merchant(createPayee("Kettle & Bean", "kettle"), TransactionCategory.FOOD, 180, 620, 6, "Coffee"),
                new Merchant(createPayee("Fresh Basket", "basket"), TransactionCategory.FOOD, 1200, 3800, 4, "Groceries"),
                new Merchant(createPayee("MetroLine Transit", "metro"), TransactionCategory.TRANSPORT, 900, 3200, 5, "Travel card top-up"),
                new Merchant(createPayee("Lumen Health", "lumen"), TransactionCategory.HEALTH, 2400, 7200, 2, "Consultation"),
                new Merchant(createPayee("Nimbus Travel", "nimbus"), TransactionCategory.TRAVEL, 4200, 9800, 1, "Flight booking"),
                new Merchant(createPayee("Thread & Co", "thread"), TransactionCategory.SHOPPING, 1400, 5200, 2, "Clothing"),
                new Merchant(createPayee("Brightwave Energy", "brightwave"), TransactionCategory.UTILITIES, 1900, 3100, 1, "Electricity bill"));

        demoLedger.post(buildHistory(everyday, savings, friends, employer, merchants));

        friends.forEach(friend -> addBeneficiary(customer, friend));
        merchants.forEach(merchant -> addBeneficiary(customer, merchant.account()));
        addGoal(savings, "New phone", GoalIcon.DEVICE, 90_000, 41_000);
        addGoal(savings, "Health checkup", GoalIcon.HEALTH, 20_000, 15_000);
        addGoal(savings, "Laptop", GoalIcon.LAPTOP, 150_000, 12_000);
        addGoal(savings, "New wardrobe", GoalIcon.SHOPPING, 40_000, 7_000);
        addGoal(savings, "Travelling", GoalIcon.TRAVEL, 250_000, 0);
        notificationService.notify(customer.getId(), NotificationType.ACCOUNT, "Welcome to Haleon",
                "Your demo accounts are ready. All balances and people are fictional.");
        log.info("Demo data created");
    }

    private List<Entry> buildHistory(Account everyday, Account savings, List<Account> friends, Account employer,
                                     List<Merchant> merchants) {
        Random random = new Random(SEED);
        YearMonth current = YearMonth.now(bankingProperties.timeZone());
        YearMonth first = current.minusMonths(MONTHS - 1L);
        Instant opening = at(first.minusMonths(1), 1, 9, 0);
        List<Entry> entries = new ArrayList<>();
        entries.add(deposit(opening, everyday, 85_000));
        entries.add(deposit(opening, savings, 120_000));
        entries.add(deposit(opening, employer, 25_000_000));
        friends.forEach(friend -> entries.add(deposit(opening, friend, 400_000)));

        for (YearMonth month = first; !month.isAfter(current); month = month.plusMonths(1)) {
            entries.add(new Entry(at(month, 1, 10, 5), employer, everyday, amount(96_500),
                    TransactionCategory.SALARY, "Monthly salary"));
            entries.add(new Entry(at(month, 2, 8, 30), everyday, savings, amount(18_000),
                    TransactionCategory.SAVINGS, "Monthly savings"));
            for (Account friend : friends) {
                for (int i = 0; i < 2; i++) {
                    entries.add(new Entry(randomTime(random, month), friend, everyday,
                            randomAmount(random, 1200, 6400), TransactionCategory.GENERAL, "Shared expenses"));
                }
            }
            for (Merchant merchant : merchants) {
                for (int i = 0; i < merchant.paymentsPerMonth(); i++) {
                    entries.add(new Entry(randomTime(random, month), everyday, merchant.account(),
                            randomAmount(random, merchant.minimum(), merchant.maximum()),
                            merchant.category(), merchant.description()));
                }
            }
        }
        Instant now = Instant.now();
        return entries.stream().filter(entry -> entry.at().isBefore(now)).toList();
    }

    private User createUser(String name, String mailbox, String password, RoleName role) {
        return userAccountFactory.create(new CreateUserRequest(name, mailbox + DOMAIN, password, "9000000000",
                LocalDate.of(1994, 5, 17), "Bengaluru", Set.of(role)));
    }

    private Account createPayee(String name, String mailbox) {
        User user = createUser(name, mailbox, UUID.randomUUID().toString(), RoleName.ROLE_CUSTOMER);
        return createAccount(user, AccountType.CURRENT, null);
    }

    private Account createAccount(User owner, AccountType type, String nickname) {
        Account account = new Account();
        account.setAccountNumber(String.valueOf(600_000_000_000L + new Random().nextLong(100_000_000_000L)));
        account.setOwner(owner);
        account.setAccountType(type);
        account.setStatus(AccountStatus.ACTIVE);
        account.setNickname(nickname);
        account.setBalance(BigDecimal.ZERO.setScale(2));
        account.setCurrency(bankingProperties.currency());
        return accountRepository.save(account);
    }

    private void addBeneficiary(User owner, Account account) {
        Beneficiary beneficiary = new Beneficiary();
        beneficiary.setOwnerId(owner.getId());
        beneficiary.setAccount(account);
        beneficiary.setName(account.getOwner().getName());
        beneficiaryRepository.save(beneficiary);
    }

    private void addGoal(Account account, String name, GoalIcon icon, long target, long saved) {
        Goal goal = new Goal();
        goal.setOwnerId(account.getOwner().getId());
        goal.setAccount(account);
        goal.setName(name);
        goal.setIcon(icon);
        goal.setTargetAmount(amount(target));
        goal.setSavedAmount(amount(saved));
        goalRepository.save(goal);
    }

    private Entry deposit(Instant at, Account account, long value) {
        return new Entry(at, null, account, amount(value), TransactionCategory.CASH, "Opening deposit");
    }

    private Instant randomTime(Random random, YearMonth month) {
        return at(month, 3 + random.nextInt(month.lengthOfMonth() - 2), 8 + random.nextInt(13), random.nextInt(60));
    }

    private Instant at(YearMonth month, int day, int hour, int minute) {
        return ZonedDateTime.of(month.atDay(day), LocalTime.of(hour, minute), bankingProperties.timeZone())
                .toInstant();
    }

    private BigDecimal randomAmount(Random random, int minimum, int maximum) {
        long paise = minimum * 100L + random.nextLong((maximum - minimum) * 100L);
        return BigDecimal.valueOf(paise, 2);
    }

    private BigDecimal amount(long value) {
        return BigDecimal.valueOf(value).setScale(2);
    }
}
