package Haleon.transaction;

import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;

public interface TransactionService {
    TransactionResponse transfer(TransferRequest request, String idempotencyKey, UserPrincipal initiator);
    TransactionResponse deposit(Long accountId, CashRequest request, String idempotencyKey, UserPrincipal staff);
    TransactionResponse withdraw(Long accountId, CashRequest request, String idempotencyKey, UserPrincipal staff);
    PageResponse<TransactionResponse> getTransactions(TransactionFilter filter, PageQuery pageQuery, Integer userId);
    PageResponse<TransactionResponse> searchAllTransactions(TransactionFilter filter, PageQuery pageQuery);
    TransactionResponse getTransaction(Long id, Integer userId);
}
