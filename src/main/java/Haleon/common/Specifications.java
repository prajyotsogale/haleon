package Haleon.common;

import jakarta.persistence.criteria.CriteriaBuilder;
import jakarta.persistence.criteria.Expression;
import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;

public final class Specifications {

    private static final char ESCAPE = '\\';

    private Specifications() {
    }

    public static <T> Specification<T> always() {
        return (root, query, builder) -> builder.conjunction();
    }

    public static Predicate containsIgnoreCase(CriteriaBuilder builder, Expression<String> field, String text) {
        String escaped = text.trim().toLowerCase()
                .replace("\\", "\\\\")
                .replace("%", "\\%")
                .replace("_", "\\_");
        return builder.like(builder.lower(field), "%" + escaped + "%", ESCAPE);
    }
}
