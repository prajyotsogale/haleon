package Haleon.goal;

import Haleon.account.Account;
import Haleon.account.AccountRepository;
import Haleon.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

/**
 * A goal earmarks part of an account balance. It never moves money, so allocations are checked against
 * the balance when they are set and are not enforced on later withdrawals.
 */
@Service
@RequiredArgsConstructor
public class GoalServiceImpl implements GoalService {

    private final GoalRepository goalRepository;
    private final AccountRepository accountRepository;

    @Override
    @Transactional(readOnly = true)
    public List<GoalResponse> getGoals(Integer ownerId) {
        return goalRepository.findByOwnerIdOrderByCreatedAtAscIdAsc(ownerId).stream()
                .map(GoalResponse::from)
                .toList();
    }

    @Override
    @Transactional
    public GoalResponse createGoal(GoalRequest request, Integer ownerId) {
        Goal goal = new Goal();
        goal.setOwnerId(ownerId);
        apply(goal, request, ownerId);
        return GoalResponse.from(goalRepository.saveAndFlush(goal));
    }

    @Override
    @Transactional
    public GoalResponse updateGoal(Long id, GoalRequest request, Integer ownerId) {
        Goal goal = findOwned(id, ownerId);
        apply(goal, request, ownerId);
        return GoalResponse.from(goal);
    }

    @Override
    @Transactional
    public void deleteGoal(Long id, Integer ownerId) {
        goalRepository.delete(findOwned(id, ownerId));
    }

    private Goal findOwned(Long id, Integer ownerId) {
        return goalRepository.findByIdAndOwnerId(id, ownerId).orElseThrow(() -> ApiException.notFound("Goal"));
    }

    private void apply(Goal goal, GoalRequest request, Integer ownerId) {
        Account account = accountRepository.findAllByIdForUpdate(List.of(request.accountId())).stream()
                .filter(candidate -> candidate.isOwnedBy(ownerId))
                .findFirst()
                .orElseThrow(() -> ApiException.notFound("Account"));
        BigDecimal allocated = goalRepository.sumAllocated(account.getId(), goal.getId())
                .add(request.savedAmount());
        boolean increasing = goal.getSavedAmount() == null
                || request.savedAmount().compareTo(goal.getSavedAmount()) > 0
                || !account.getId().equals(goal.getAccount().getId());
        if (increasing && allocated.compareTo(account.getBalance()) > 0) {
            throw ApiException.unprocessable("ALLOCATION_EXCEEDS_BALANCE",
                    "Your goals cannot set aside more than the account balance");
        }
        goal.setAccount(account);
        goal.setName(request.name().trim());
        goal.setIcon(request.icon());
        goal.setTargetAmount(request.targetAmount());
        goal.setSavedAmount(request.savedAmount());
        goal.setTargetDate(request.targetDate());
    }
}
