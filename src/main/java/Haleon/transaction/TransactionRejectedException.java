package Haleon.transaction;

import Haleon.common.ApiException;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
public class TransactionRejectedException extends ApiException {

    private final FailureCode failureCode;

    public TransactionRejectedException(FailureCode failureCode) {
        super(HttpStatus.UNPROCESSABLE_CONTENT, failureCode.name(), failureCode.getMessage());
        this.failureCode = failureCode;
    }
}
