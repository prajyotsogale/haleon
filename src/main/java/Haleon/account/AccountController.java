package Haleon.account;

import Haleon.auth.userdetails.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @GetMapping
    public List<AccountResponse> getAccounts(@AuthenticationPrincipal UserPrincipal principal) {
        return accountService.getAccounts(principal.getId());
    }

    @GetMapping("/{id}")
    public AccountResponse getAccount(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        return accountService.getAccount(id, principal.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AccountResponse openAccount(@Valid @RequestBody OpenAccountRequest request,
                                       @AuthenticationPrincipal UserPrincipal principal) {
        return accountService.openAccount(request, principal);
    }

    @PatchMapping("/{id}")
    public AccountResponse updateAccount(@PathVariable Long id,
                                         @Valid @RequestBody UpdateAccountRequest request,
                                         @AuthenticationPrincipal UserPrincipal principal) {
        return accountService.updateAccount(id, request, principal.getId());
    }
}
