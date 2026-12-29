import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Form, FormActions, FormError } from '@/components/ui/Form';
import { useCreateUser } from '@/hooks/useAdmin';
import type { RoleName } from '@/types/api';
import { applyServerErrors } from '../auth/applyServerErrors';
import { emptyPerson, personSchema, type PersonValues } from '../auth/authForms';
import { PersonFields } from '../auth/PersonFields';
import { RoleCheckboxes } from './RoleCheckboxes';

export function CreateUserDialog({ onClose }: { onClose: () => void }) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<PersonValues>({
    resolver: zodResolver(personSchema),
    defaultValues: emptyPerson,
  });
  const [roles, setRoles] = useState<RoleName[]>(['ROLE_EMPLOYEE']);
  const createUser = useCreateUser();
  const { showSuccess } = useToast();

  return (
    <Dialog title="Add user" onClose={onClose}>
      <Form
        onSubmit={handleSubmit((values) =>
          createUser.mutate(
            { ...values, roles },
            {
              onSuccess: (user) => {
                showSuccess(`${user.name} added`);
                onClose();
              },
              onError: (error) => applyServerErrors(error, Object.keys(emptyPerson), setError),
            },
          ),
        )}
      >
        <FormError>{errors.root?.message}</FormError>
        <PersonFields register={register} errors={errors} passwordLabel="Temporary password" />
        <RoleCheckboxes selected={roles} onChange={setRoles} />
        <FormActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" disabled={roles.length === 0} pending={createUser.isPending}>
            Add user
          </Button>
        </FormActions>
      </Form>
    </Dialog>
  );
}
