package Haleon.analytics;

import Haleon.transaction.Transaction;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

import java.time.Instant;
import java.util.List;

public interface CashFlowRepository extends Repository<Transaction, Long> {

    // Movements between a customer's own accounts are neither income nor spending.
    @Query(value = """
            SELECT cast(t.created_at AT TIME ZONE :zone AS date) AS day,
                   CASE WHEN s.owner_id = :userId THEN 'SPENDING' ELSE 'INCOME' END AS flow,
                   t.category AS category,
                   sum(t.amount) AS total
            FROM transactions t
            LEFT JOIN accounts s ON s.id = t.source_account_id
            LEFT JOIN accounts d ON d.id = t.destination_account_id
            WHERE t.status = 'COMPLETED'
              AND t.created_at >= :from AND t.created_at < :to
              AND (s.owner_id = :userId OR d.owner_id = :userId)
              AND s.owner_id IS DISTINCT FROM d.owner_id
            GROUP BY 1, 2, 3
            """, nativeQuery = true)
    List<CashFlowRow> findCashFlow(Integer userId, String zone, Instant from, Instant to);
}
