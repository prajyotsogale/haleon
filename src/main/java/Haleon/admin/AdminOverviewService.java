package Haleon.admin;

import Haleon.account.AccountRepository;
import Haleon.account.AccountStatus;
import Haleon.auth.role.RoleName;
import Haleon.auth.user.UserRepository;
import Haleon.common.BankingProperties;
import Haleon.transaction.TransactionRepository;
import Haleon.transaction.TransactionStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;

@Service
@RequiredArgsConstructor
public class AdminOverviewService {

    private final UserRepository userRepository;
    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final BankingProperties bankingProperties;

    @Transactional(readOnly = true)
    public AdminOverview getOverview() {
        Instant startOfDay = LocalDate.now(bankingProperties.timeZone())
                .atStartOfDay(bankingProperties.timeZone())
                .toInstant();
        return new AdminOverview(
                userRepository.countByRolesRoleName(RoleName.ROLE_CUSTOMER),
                accountRepository.countByStatus(AccountStatus.ACTIVE),
                accountRepository.countByStatus(AccountStatus.FROZEN),
                accountRepository.sumBalances(),
                transactionRepository.countByStatusAndCreatedAtGreaterThanEqual(
                        TransactionStatus.COMPLETED, startOfDay),
                transactionRepository.countByStatusAndCreatedAtGreaterThanEqual(TransactionStatus.FAILED, startOfDay),
                transactionRepository.sumCompletedSince(startOfDay),
                bankingProperties.currency());
    }
}
