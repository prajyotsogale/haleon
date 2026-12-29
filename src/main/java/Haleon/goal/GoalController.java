package Haleon.goal;

import Haleon.auth.userdetails.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/goals")
@RequiredArgsConstructor
public class GoalController {

    private final GoalService goalService;

    @GetMapping
    public List<GoalResponse> getGoals(@AuthenticationPrincipal UserPrincipal principal) {
        return goalService.getGoals(principal.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public GoalResponse createGoal(@Valid @RequestBody GoalRequest request,
                                   @AuthenticationPrincipal UserPrincipal principal) {
        return goalService.createGoal(request, principal.getId());
    }

    @PutMapping("/{id}")
    public GoalResponse updateGoal(@PathVariable Long id, @Valid @RequestBody GoalRequest request,
                                   @AuthenticationPrincipal UserPrincipal principal) {
        return goalService.updateGoal(id, request, principal.getId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteGoal(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        goalService.deleteGoal(id, principal.getId());
    }
}
