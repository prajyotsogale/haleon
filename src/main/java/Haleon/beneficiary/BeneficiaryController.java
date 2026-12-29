package Haleon.beneficiary;

import Haleon.auth.userdetails.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/beneficiaries")
@RequiredArgsConstructor
public class BeneficiaryController {

    private final BeneficiaryService beneficiaryService;

    @GetMapping
    public List<BeneficiaryResponse> getBeneficiaries(@AuthenticationPrincipal UserPrincipal principal) {
        return beneficiaryService.getBeneficiaries(principal.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BeneficiaryResponse addBeneficiary(@Valid @RequestBody AddBeneficiaryRequest request,
                                              @AuthenticationPrincipal UserPrincipal principal) {
        return beneficiaryService.addBeneficiary(request, principal);
    }

    @PutMapping("/{id}")
    public BeneficiaryResponse updateBeneficiary(@PathVariable Long id,
                                                 @Valid @RequestBody UpdateBeneficiaryRequest request,
                                                 @AuthenticationPrincipal UserPrincipal principal) {
        return beneficiaryService.updateBeneficiary(id, request, principal.getId());
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removeBeneficiary(@PathVariable Long id, @AuthenticationPrincipal UserPrincipal principal) {
        beneficiaryService.removeBeneficiary(id, principal);
    }
}
