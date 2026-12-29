import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useSession } from '@/components/providers/SessionProvider';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/Fields';
import { Form, FormActions, FormError } from '@/components/ui/Form';
import { useUpdateProfile } from '@/hooks/useProfile';
import type { User } from '@/types/user';
import { applyServerErrors } from '../auth/applyServerErrors';
import { personSchema } from '../auth/authForms';

const detailsSchema = personSchema.pick({ name: true, phoneNumber: true }).extend({
  address: z.string().trim().max(255, 'Use 255 characters or fewer'),
});

type DetailsValues = z.infer<typeof detailsSchema>;

export function DetailsForm({ user }: { user: User }) {
  const { register, handleSubmit, setError, reset, formState: { errors, isDirty } } = useForm<DetailsValues>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { name: user.name, phoneNumber: user.phoneNumber, address: user.address ?? '' },
  });
  const { updateUser } = useSession();
  const { showSuccess } = useToast();
  const updateProfile = useUpdateProfile();

  return (
    <Form
      onSubmit={handleSubmit((values) =>
        updateProfile.mutate(values, {
          onSuccess: (updated) => {
            updateUser(updated);
            reset(values);
            showSuccess('Profile updated');
          },
          onError: (error) => applyServerErrors(error, Object.keys(detailsSchema.shape), setError),
        }),
      )}
    >
      <FormError>{errors.root?.message}</FormError>
      <TextField label="Full name" autoComplete="name" error={errors.name?.message} {...register('name')} />
      <TextField label="Phone number" type="tel" autoComplete="tel" error={errors.phoneNumber?.message} {...register('phoneNumber')} />
      <TextField label="Address" autoComplete="street-address" error={errors.address?.message} {...register('address')} />
      <FormActions>
        <Button type="submit" disabled={!isDirty} pending={updateProfile.isPending}>
          Save changes
        </Button>
      </FormActions>
    </Form>
  );
}
