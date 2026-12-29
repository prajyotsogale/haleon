package Haleon.audit;

import Haleon.common.BankingProperties;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;
import Haleon.common.Specifications;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class AuditServiceImpl implements AuditService {

    private final AuditLogRepository auditLogRepository;
    private final BankingProperties bankingProperties;

    @Override
    @Transactional
    public void record(AuditEvent event) {
        auditLogRepository.save(AuditLog.builder()
                .action(event.action())
                .outcome(event.outcome())
                .actorId(event.actorId())
                .actorEmail(event.actorEmail())
                .entityType(event.entityType())
                .entityId(event.entityId())
                .details(event.details())
                .ipAddress(currentIpAddress())
                .createdAt(Instant.now())
                .build());
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AuditLogResponse> search(AuditFilter filter, PageQuery pageQuery) {
        return PageResponse.of(
                auditLogRepository.findAll(matching(filter), pageQuery.newestFirst()),
                AuditLogResponse::from
        );
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<LoginRecordResponse> getLoginHistory(Integer userId, PageQuery pageQuery) {
        return PageResponse.of(
                auditLogRepository.findByActorIdAndAction(userId, AuditAction.LOGIN, pageQuery.newestFirst()),
                LoginRecordResponse::from
        );
    }

    private Specification<AuditLog> matching(AuditFilter filter) {
        Specification<AuditLog> specification = Specifications.always();
        if (filter.action() != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("action"), filter.action()));
        }
        if (filter.outcome() != null) {
            specification = specification.and((root, query, builder) ->
                    builder.equal(root.get("outcome"), filter.outcome()));
        }
        if (StringUtils.hasText(filter.search())) {
            specification = specification.and((root, query, builder) -> builder.or(
                    Specifications.containsIgnoreCase(builder, root.get("actorEmail"), filter.search()),
                    Specifications.containsIgnoreCase(builder, root.get("details"), filter.search())));
        }
        if (filter.from() != null) {
            Instant start = filter.from().atStartOfDay(bankingProperties.timeZone()).toInstant();
            specification = specification.and((root, query, builder) ->
                    builder.greaterThanOrEqualTo(root.get("createdAt"), start));
        }
        if (filter.to() != null) {
            Instant end = filter.to().plusDays(1).atStartOfDay(bankingProperties.timeZone()).toInstant();
            specification = specification.and((root, query, builder) ->
                    builder.lessThan(root.get("createdAt"), end));
        }
        return specification;
    }

    private String currentIpAddress() {
        return RequestContextHolder.getRequestAttributes() instanceof ServletRequestAttributes attributes
                ? attributes.getRequest().getRemoteAddr()
                : null;
    }
}
