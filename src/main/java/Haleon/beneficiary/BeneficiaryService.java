package Haleon.beneficiary;

import Haleon.auth.userdetails.UserPrincipal;

import java.util.List;

public interface BeneficiaryService {
    List<BeneficiaryResponse> getBeneficiaries(Integer ownerId);
    Long getDestinationAccountId(Long id, Integer ownerId);
    BeneficiaryResponse addBeneficiary(AddBeneficiaryRequest request, UserPrincipal owner);
    BeneficiaryResponse updateBeneficiary(Long id, UpdateBeneficiaryRequest request, Integer ownerId);
    void removeBeneficiary(Long id, UserPrincipal owner);
}
