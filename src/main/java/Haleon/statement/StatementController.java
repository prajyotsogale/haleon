package Haleon.statement;

import Haleon.auth.userdetails.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/accounts/{accountId}/statement")
@RequiredArgsConstructor
public class StatementController {

    private final StatementService statementService;

    @GetMapping
    public StatementResponse getStatement(@PathVariable Long accountId,
                                          @RequestParam LocalDate from,
                                          @RequestParam LocalDate to,
                                          @AuthenticationPrincipal UserPrincipal principal) {
        return statementService.getStatement(accountId, from, to, principal.getId());
    }

    @GetMapping(value = "/csv", produces = "text/csv;charset=UTF-8")
    public ResponseEntity<String> getStatementCsv(@PathVariable Long accountId,
                                                  @RequestParam LocalDate from,
                                                  @RequestParam LocalDate to,
                                                  @AuthenticationPrincipal UserPrincipal principal) {
        String csv = statementService.getStatementCsv(accountId, from, to, principal.getId());
        ContentDisposition attachment = ContentDisposition.attachment()
                .filename("haleon-statement-%s-to-%s.csv".formatted(from, to))
                .build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, attachment.toString())
                .body(csv);
    }
}
