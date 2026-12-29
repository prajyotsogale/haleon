package Haleon.account;

import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.PageQuery;
import Haleon.common.PageResponse;

import java.util.List;

public interface AccountService {
    List<AccountResponse> getAccounts(Integer ownerId);
    AccountResponse getAccount(Long id, Integer ownerId);
    Account requireOwned(Long id, Integer ownerId);
    AccountResponse openAccount(OpenAccountRequest request, UserPrincipal owner);
    AccountResponse updateAccount(Long id, UpdateAccountRequest request, Integer ownerId);
    PageResponse<AccountResponse> searchAccounts(AccountFilter filter, PageQuery pageQuery);
    AccountResponse changeStatus(Long id, UpdateAccountStatusRequest request, UserPrincipal actor);
}
