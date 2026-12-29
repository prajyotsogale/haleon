'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useSession } from '@/components/providers/SessionProvider';
import { Button } from '@/components/ui/Button';
import { Form, FormError } from '@/components/ui/Form';
import { applyServerErrors } from './applyServerErrors';
import styles from './AuthForms.module.scss';
import { emptyPerson, personSchema, type PersonValues } from './authForms';
import { PersonFields } from './PersonFields';
import { useSignedInRedirect } from './useSignedInRedirect';

export function RegisterForm() {
  const { register: createAccount } = useSession();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<PersonValues>({
    resolver: zodResolver(personSchema),
    defaultValues: emptyPerson,
  });
  useSignedInRedirect();

  return (
    <>
      <h1>Create your account</h1>
      <Form
        onSubmit={handleSubmit((values) =>
          createAccount(values).catch((error) => applyServerErrors(error, Object.keys(emptyPerson), setError)),
        )}
      >
        <FormError>{errors.root?.message}</FormError>
        <PersonFields register={register} errors={errors} passwordLabel="Password" />
        <Button type="submit" fullWidth pending={isSubmitting}>
          Create account
        </Button>
      </Form>
      <p className={styles.alternative}>
        Already a customer? <Link href="/login">Sign in</Link>
      </p>
    </>
  );
}
