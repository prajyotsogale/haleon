'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { useSession } from '@/components/providers/SessionProvider';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { Form, FormError } from '@/components/ui/Form';
import { applyServerErrors } from './applyServerErrors';
import styles from './AuthForms.module.scss';
import { loginSchema, type LoginValues } from './authForms';
import { useSignedInRedirect } from './useSignedInRedirect';

export function LoginForm({ next }: { next?: string }) {
  const { signIn } = useSession();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });
  useSignedInRedirect(next);

  return (
    <>
      <h1>Sign in</h1>
      <Form
        onSubmit={handleSubmit((values) => signIn(values).catch((error) => applyServerErrors(error, [], setError)))}
      >
        <FormError>{errors.root?.message}</FormError>
        <TextField label="Email" type="email" autoComplete="username" error={errors.email?.message} {...register('email')} />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button type="submit" fullWidth pending={isSubmitting}>
          Sign in
        </Button>
      </Form>
      <p className={styles.alternative}>
        New to Haleon? <Link href="/register">Create an account</Link>
      </p>
    </>
  );
}
