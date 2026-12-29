package Haleon.transaction;

import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequiredArgsConstructor
public class TransactionController {

    public static final String IDEMPOTENCY_HEADER = "Idempotency-Key";

    private final TransactionService transactionService;

    @PostMapping("/transfers")
    @ResponseStatus(HttpStatus.CREATED)
    public TransactionResponse transfer(
            @RequestHeader(IDEMPOTENCY_HEADER) @Size(min = 8, max = 80) String idempotencyKey,
            @Valid @RequestBody TransferRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {
        return transactionService.transfer(request, idempotencyKey, principal);
    }

    @GetMapping("/transactions")
    public PageResponse<TransactionResponse> getTransactions(TransactionFilter filter,
                                                             @Valid PageQuery pageQuery,
                                                             @AuthenticationPrincipal UserPrincipal principal) {
        return transactionService.getTransactions(filter, pageQuery, principal.getId());
    }

    @GetMapping("/transactions/{id}")
    public TransactionResponse getTransaction(@PathVariable Long id,
                                              @AuthenticationPrincipal UserPrincipal principal) {
        return transactionService.getTransaction(id, principal.getId());
    }
}
