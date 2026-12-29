package Haleon.beneficiary;

import Haleon.account.Account;
import Haleon.account.AccountRepository;
import Haleon.account.AccountStatus;
import Haleon.audit.AuditAction;
import Haleon.audit.AuditEvent;
import Haleon.audit.AuditService;
import Haleon.auth.userdetails.UserPrincipal;
import Haleon.common.ApiException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BeneficiaryServiceImpl implements BeneficiaryService {

    private static final String ENTITY = "BENEFICIARY";

    private final BeneficiaryRepository beneficiaryRepository;
    private final AccountRepository accountRepository;
    private final AuditService auditService;

    @Override
    @Transactional(readOnly = true)
    public List<BeneficiaryResponse> getBeneficiaries(Integer ownerId) {
        return beneficiaryRepository.findByOwnerIdOrderByNameAscIdAsc(ownerId).stream()
                .map(BeneficiaryResponse::from)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public Long getDestinationAccountId(Long id, Integer ownerId) {
        return findOwned(id, ownerId).getAccount().getId();
    }

    @Override
    @Transactional
    public BeneficiaryResponse addBeneficiary(AddBeneficiaryRequest request, UserPrincipal owner) {
        Account account = accountRepository.findByAccountNumber(request.accountNumber())
                .filter(candidate -> candidate.getStatus() != AccountStatus.CLOSED)
                .orElseThrow(() -> ApiException.unprocessable("UNKNOWN_ACCOUNT",
                        "No Haleon account matches this number"));
        if (account.isOwnedBy(owner.getId())) {
            throw ApiException.unprocessable("OWN_ACCOUNT", "Your own accounts are already available for transfers");
        }
        if (beneficiaryRepository.existsByOwnerIdAndAccountId(owner.getId(), account.getId())) {
            throw ApiException.conflict("BENEFICIARY_EXISTS", "This account is already one of your beneficiaries");
        }
        Beneficiary beneficiary = new Beneficiary();
        beneficiary.setOwnerId(owner.getId());
        beneficiary.setAccount(account);
        applyNames(beneficiary, request.name(), request.nickname());
        beneficiaryRepository.saveAndFlush(beneficiary);
        audit(AuditAction.BENEFICIARY_ADDED, beneficiary, owner);
        return BeneficiaryResponse.from(beneficiary);
    }

    @Override
    @Transactional
    public BeneficiaryResponse updateBeneficiary(Long id, UpdateBeneficiaryRequest request, Integer ownerId) {
        Beneficiary beneficiary = findOwned(id, ownerId);
        applyNames(beneficiary, request.name(), request.nickname());
        return BeneficiaryResponse.from(beneficiary);
    }

    @Override
    @Transactional
    public void removeBeneficiary(Long id, UserPrincipal owner) {
        Beneficiary beneficiary = findOwned(id, owner.getId());
        beneficiaryRepository.delete(beneficiary);
        audit(AuditAction.BENEFICIARY_REMOVED, beneficiary, owner);
    }

    private Beneficiary findOwned(Long id, Integer ownerId) {
        return beneficiaryRepository.findByIdAndOwnerId(id, ownerId)
                .orElseThrow(() -> ApiException.notFound("Beneficiary"));
    }

    private void applyNames(Beneficiary beneficiary, String name, String nickname) {
        beneficiary.setName(name.trim());
        beneficiary.setNickname(StringUtils.hasText(nickname) ? nickname.trim() : null);
    }

    private void audit(AuditAction action, Beneficiary beneficiary, UserPrincipal owner) {
        auditService.record(AuditEvent.success(action, owner.getId(), owner.getUsername())
                .on(ENTITY, beneficiary.getId())
                .withDetails(beneficiary.getName() + " " + beneficiary.getAccount().getMaskedNumber()));
    }
}
