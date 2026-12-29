package Haleon.admin;

import Haleon.account.AccountFilter;
import Haleon.account.AccountResponse;
import Haleon.account.AccountService;
import Haleon.account.UpdateAccountStatusRequest;
import Haleon.audit.AuditFilter;
import Haleon.audit.AuditLogResponse;
import Haleon.audit.AuditService;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;
import Haleon.transaction.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin")
@PreAuthorize("hasAnyRole('EMPLOYEE', 'ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminOverviewService adminOverviewService;
    private final AccountService accountService;
    private final TransactionService transactionService;
    private final AuditService auditService;

    @GetMapping("/overview")
    public AdminOverview getOverview() {
        return adminOverviewService.getOverview();
    }

    @GetMapping("/accounts")
    public PageResponse<AccountResponse> getAccounts(AccountFilter filter, @Valid PageQuery pageQuery) {
        return accountService.searchAccounts(filter, pageQuery);
    }

    @PatchMapping("/accounts/{id}/status")
    public AccountResponse changeAccountStatus(@PathVariable Long id,
                                               @Valid @RequestBody UpdateAccountStatusRequest request,
                                               @AuthenticationPrincipal UserPrincipal principal) {
        return accountService.changeStatus(id, request, principal);
    }

    @PostMapping("/accounts/{id}/deposits")
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionResponse deposit(
            @PathVariable Long id,
            @RequestHeader(TransactionController.IDEMPOTENCY_HEADER) @Size(min = 8, max = 80) String idempotencyKey,
            @Valid @RequestBody CashRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return transactionService.deposit(id, request, idempotencyKey, principal);
    }

    @PostMapping("/accounts/{id}/withdrawals")
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionResponse withdraw(
            @PathVariable Long id,
            @RequestHeader(TransactionController.IDEMPOTENCY_HEADER) @Size(min = 8, max = 80) String idempotencyKey,
            @Valid @RequestBody CashRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return transactionService.withdraw(id, request, idempotencyKey, principal);
    }

    @GetMapping("/transactions")
    public PageResponse<TransactionResponse> getTransactions(TransactionFilter filter, @Valid PageQuery pageQuery) {
        return transactionService.searchAllTransactions(filter, pageQuery);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/audit-logs")
    public PageResponse<AuditLogResponse> getAuditLogs(AuditFilter filter, @Valid PageQuery pageQuery) {
        return auditService.search(filter, pageQuery);
    }
}
