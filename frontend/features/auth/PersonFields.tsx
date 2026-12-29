import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { TextField } from '@/components/ui/Fields';
import { FormRow } from '@/components/ui/Form';
import type { PersonValues } from './authForms';

interface PersonFieldsProps {
  register: UseFormRegister<PersonValues>;
  errors: FieldErrors<PersonValues>;
  passwordLabel: string;
}

export function PersonFields({ register, errors, passwordLabel }: PersonFieldsProps) {
  return (
    <>
      <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField label="Email" type="email" autoComplete="username" error={errors.email?.message} {...register('email')} />
      <FormRow>
        <TextField label="Phone number" type="tel" autoComplete="tel" error={errors.phoneNumber?.message} {...register('phoneNumber')} />
        <TextField label="Date of birth" type="date" autoComplete="bday" error={errors.dob?.message} {...register('dob')} />
      </FormRow>
      <TextField
        label={passwordLabel}
        type="password"
        autoComplete="new-password"
        hint="At least 10 characters with a letter and a number"
        error={errors.password?.message}
        {...register('password')}
      />
    </>
  );
}
