package Haleon.analytics;

import Haleon.auth.userdetails.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.YearMonth;

@RestController
@RequestMapping("/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/cash-flow")
    public CashFlowReport getCashFlow(@RequestParam(required = false) YearMonth month,
                                      @AuthenticationPrincipal UserPrincipal principal) {
        return analyticsService.getCashFlow(principal.getId(), month);
    }
}
