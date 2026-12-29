import { useState } from 'react';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog, Dialog, MutationError } from '@/components/ui/Dialog';
import { FormActions } from '@/components/ui/Form';
import { useSetUserEnabled, useSetUserRoles } from '@/hooks/useAdmin';
import type { User } from '@/types/user';
import { RoleCheckboxes } from './RoleCheckboxes';

interface UserDialogProps {
  user: User;
  onClose: () => void;
}

export function RolesDialog({ user, onClose }: UserDialogProps) {
  const [roles, setRoles] = useState(user.roles);
  const setUserRoles = useSetUserRoles(user.id);
  const { showSuccess } = useToast();
  return (
    <Dialog title={`Roles for ${user.name}`} onClose={onClose}>
      <RoleCheckboxes selected={roles} onChange={setRoles} />
      <MutationError error={setUserRoles.error} />
      <FormActions>
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button
          disabled={roles.length === 0}
          pending={setUserRoles.isPending}
          onClick={() =>
            setUserRoles.mutate(roles, {
              onSuccess: () => {
                showSuccess('Roles updated');
                onClose();
              },
            })
          }
        >
          Save roles
        </Button>
      </FormActions>
    </Dialog>
  );
}

export function UserStatusDialog({ user, onClose }: UserDialogProps) {
  const setUserEnabled = useSetUserEnabled(user.id);
  const { showSuccess } = useToast();
  const action = user.enabled ? 'Disable' : 'Enable';
  return (
    <ConfirmDialog
      title={`${action} ${user.name}`}
      confirmLabel={`${action} access`}
      tone={user.enabled ? 'danger' : 'primary'}
      pending={setUserEnabled.isPending}
      error={setUserEnabled.error}
      onClose={onClose}
      onConfirm={() =>
        setUserEnabled.mutate(!user.enabled, {
          onSuccess: () => {
            showSuccess(`${user.name} ${user.enabled ? 'disabled' : 'enabled'}`);
            onClose();
          },
        })
      }
    >
      <p>
        {user.enabled
          ? 'They will be signed out immediately and cannot sign in until enabled again.'
          : 'They will be able to sign in again.'}
      </p>
    </ConfirmDialog>
  );
}
