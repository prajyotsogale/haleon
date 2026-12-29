package Haleon.auth.user;

import jakarta.validation.Constraint;
import jakarta.validation.ConstraintValidator;
import jakarta.validation.ConstraintValidatorContext;
import jakarta.validation.Payload;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.nio.charset.StandardCharsets;

@Target({ElementType.FIELD, ElementType.PARAMETER, ElementType.RECORD_COMPONENT})
@Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = ValidPassword.Validator.class)
public @interface ValidPassword {

    String message() default "must be 10 to 72 characters and contain a letter and a number";

    Class<?>[] groups() default {};

    Class<? extends Payload>[] payload() default {};

    class Validator implements ConstraintValidator<ValidPassword, String> {

        private static final int MIN_LENGTH = 10;
        private static final int BCRYPT_MAX_BYTES = 72;

        @Override
        public boolean isValid(String password, ConstraintValidatorContext context) {
            if (password == null) {
                return true;
            }
            return password.length() >= MIN_LENGTH
                    && password.getBytes(StandardCharsets.UTF_8).length <= BCRYPT_MAX_BYTES
                    && password.chars().anyMatch(Character::isLetter)
                    && password.chars().anyMatch(Character::isDigit);
        }
    }
}
