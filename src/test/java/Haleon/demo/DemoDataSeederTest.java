package Haleon.demo;

import Haleon.support.PostgresConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = "DEMO_PASSWORD=demo-password-1")
@ActiveProfiles({"demo", "test"})
@Import(PostgresConfiguration.class)
class DemoDataSeederTest {

    @Autowired
    private JdbcTemplate jdbcTemplate;
    @Autowired
    private DemoDataSeeder seeder;

    @Test
    void demoBalances_matchTheLedger() {
        Integer mismatches = jdbcTemplate.queryForObject("""
                SELECT count(*) FROM accounts a
                WHERE a.balance <> (
                    SELECT coalesce(sum(CASE WHEN t.destination_account_id = a.id THEN t.amount ELSE -t.amount END), 0)
                    FROM transactions t
                    WHERE t.status = 'COMPLETED' AND a.id IN (t.source_account_id, t.destination_account_id))
                """, Integer.class);

        assertThat(mismatches).isZero();
        assertThat(count()).isPositive();
    }

    @Test
    void demoData_isCreatedOnce() {
        long before = count();

        seeder.run(null);

        assertThat(count()).isEqualTo(before);
    }

    private long count() {
        return jdbcTemplate.queryForObject("SELECT count(*) FROM transactions", Long.class);
    }
}
