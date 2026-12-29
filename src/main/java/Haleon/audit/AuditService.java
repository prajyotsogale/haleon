package Haleon.audit;

import Haleon.common.PageQuery;
import Haleon.common.PageResponse;

public interface AuditService {
    void record(AuditEvent event);
    PageResponse<AuditLogResponse> search(AuditFilter filter, PageQuery pageQuery);
    PageResponse<LoginRecordResponse> getLoginHistory(Integer userId, PageQuery pageQuery);
}
