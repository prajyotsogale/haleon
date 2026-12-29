package Haleon.transaction;

import Haleon.common.Specifications;
import jakarta.persistence.criteria.From;
import jakarta.persistence.criteria.JoinType;
import jakarta.persistence.criteria.Path;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

import java.time.Instant;
import java.time.ZoneId;

final class TransactionSpecifications {

    private static final String SOURCE = "sourceAccount";
    private static final String DESTINATION = "destinationAccount";

    private TransactionSpecifications() {
    }

    /** Failed attempts are visible to the sender only; the recipient never learns about them. */
    static Specification<Transaction> visibleTo(Integer userId) {
        return (root, query, builder) -> builder.or(
                builder.equal(ownerId(root, SOURCE), userId),
                builder.and(
                        builder.equal(ownerId(root, DESTINATION), userId),
                        builder.equal(root.get("status"), TransactionStatus.COMPLETED)));
    }

    static Specification<Transaction> involvingAccount(Long accountId) {
        return (root, query, builder) -> builder.or(
                builder.equal(accountId(root, SOURCE), accountId),
                builder.equal(accountId(root, DESTINATION), accountId));
    }

    static Specification<Transaction> withDirection(TransactionDirection direction, Integer userId) {
        return (root, query, builder) -> {
            Predicate debited = builder.equal(ownerId(root, SOURCE), userId);
            Predicate credited = builder.equal(ownerId(root, DESTINATION), userId);
            Predicate notDebited = builder.or(builder.isNull(root.get(SOURCE)),
                    builder.notEqual(ownerId(root, SOURCE), userId));
            Predicate notCredited = builder.or(builder.isNull(root.get(DESTINATION)),
                    builder.notEqual(ownerId(root, DESTINATION), userId));
            return switch (direction) {
                case INTERNAL -> builder.and(debited, credited);
                case DEBIT -> builder.and(debited, notCredited);
                case CREDIT -> builder.and(credited, notDebited);
            };
        };
    }

    static Specification<Transaction> matching(TransactionFilter filter, ZoneId zone) {
        Specification<Transaction> specification = Specifications.always();
        if (filter.type() != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("type"), filter.type()));
        }
        if (filter.status() != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("status"), filter.status()));
        }
        if (filter.category() != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("category"), filter.category()));
        }
        if (StringUtils.hasText(filter.search())) {
            specification = specification.and((root, query, builder) -> builder.or(
                    Specifications.containsIgnoreCase(builder, root.get("reference"), filter.search()),
                    Specifications.containsIgnoreCase(builder, root.get("description"), filter.search()),
                    Specifications.containsIgnoreCase(builder,
                            join(join(root, SOURCE), "owner").get("name"), filter.search()),
                    Specifications.containsIgnoreCase(builder,
                            join(join(root, DESTINATION), "owner").get("name"), filter.search())));
        }
        if (filter.from() != null) {
            Instant start = filter.from().atStartOfDay(zone).toInstant();
            specification = specification.and((root, query, builder) ->
                    builder.greaterThanOrEqualTo(root.get("createdAt"), start));
        }
        if (filter.to() != null) {
            Instant end = filter.to().plusDays(1).atStartOfDay(zone).toInstant();
            specification = specification.and((root, query, builder) ->
                    builder.lessThan(root.get("createdAt"), end));
        }
        return specification;
    }

    private static Path<Long> accountId(From<?, ?> root, String side) {
        return join(root, side).get("id");
    }

    private static Path<Integer> ownerId(From<?, ?> root, String side) {
        return join(root, side).get("owner").get("id");
    }

    private static From<?, ?> join(From<?, ?> from, String attribute) {
        return from.getJoins().stream()
                .filter(join -> join.getAttribute().getName().equals(attribute))
                .<From<?, ?>>map(join -> join)
                .findFirst()
                .orElseGet(() -> from.join(attribute, JoinType.LEFT));
    }
}
