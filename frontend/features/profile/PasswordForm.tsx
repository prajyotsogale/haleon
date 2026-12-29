import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useSession } from '@/components/providers/SessionProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { Form, FormActions, FormError } from '@/components/ui/Form';
import { useChangePassword } from '@/hooks/useProfile';
import { applyServerErrors } from '../auth/applyServerErrors';
import { passwordSchema } from '../auth/authForms';

const passwordFormSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: passwordSchema,
    confirmation: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmation, {
    path: ['confirmation'],
    message: 'The passwords do not match',
  });

type PasswordValues = z.infer<typeof passwordFormSchema>;

export function PasswordForm() {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<PasswordValues>({
    resolver: zodResolver(passwordFormSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmation: '' },
  });
  const { forget } = useSession();
  const { showSuccess } = useToast();
  const changePassword = useChangePassword();

  return (
    <Form
      onSubmit={handleSubmit(({ currentPassword, newPassword }) =>
        changePassword.mutate(
          { currentPassword, newPassword },
          {
            onSuccess: () => {
              showSuccess('Password changed. Sign in with your new password.');
              forget();
            },
            onError: (error) => applyServerErrors(error, ['newPassword'], setError),
          },
        ),
      )}
    >
      <FormError>{errors.root?.message}</FormError>
      <TextField label="Current password" type="password" autoComplete="current-password" error={errors.currentPassword?.message} {...register('currentPassword')} />
      <TextField
        label="New password"
        type="password"
        autoComplete="new-password"
        hint="At least 10 characters with a letter and a number"
        error={errors.newPassword?.message}
        {...register('newPassword')}
      />
      <TextField label="Repeat new password" type="password" autoComplete="new-password" error={errors.confirmation?.message} {...register('confirmation')} />
      <FormActions>
        <Button type="submit" pending={changePassword.isPending}>
          Change password
        </Button>
      </FormActions>
    </Form>
  );
}
