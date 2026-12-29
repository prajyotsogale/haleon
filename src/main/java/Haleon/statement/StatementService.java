package Haleon.statement;

import java.time.LocalDate;

public interface StatementService {
    StatementResponse getStatement(Long accountId, LocalDate from, LocalDate to, Integer ownerId);
    String getStatementCsv(Long accountId, LocalDate from, LocalDate to, Integer ownerId);
}
