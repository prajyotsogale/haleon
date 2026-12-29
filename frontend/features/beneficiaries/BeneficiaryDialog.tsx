import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useToast } from '@/components/providers/ToastProvider';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { TextField } from '@/components/ui/Fields';
import { Form, FormActions, FormError } from '@/components/ui/Form';
import { useAddBeneficiary, useUpdateBeneficiary } from '@/hooks/useBeneficiaries';
import type { Beneficiary } from '@/types/banking';
import { applyServerErrors } from '../auth/applyServerErrors';

const beneficiarySchema = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(120, 'Use 120 characters or fewer'),
  nickname: z.string().trim().max(60, 'Use 60 characters or fewer'),
  accountNumber: z.string().trim().regex(/^\d{12}$/, 'Enter the 12-digit account number'),
});

type BeneficiaryValues = z.infer<typeof beneficiarySchema>;

interface BeneficiaryDialogProps {
  beneficiary?: Beneficiary;
  onClose: () => void;
}

export function BeneficiaryDialog({ beneficiary, onClose }: BeneficiaryDialogProps) {
  const { register, handleSubmit, setError, formState: { errors } } = useForm<BeneficiaryValues>({
    resolver: zodResolver(beneficiarySchema),
    defaultValues: {
      name: beneficiary?.name ?? '',
      nickname: beneficiary?.nickname ?? '',
      accountNumber: beneficiary?.accountNumber ?? '',
    },
  });
  const { showSuccess } = useToast();
  const add = useAddBeneficiary();
  const update = useUpdateBeneficiary(beneficiary?.id ?? 0);

  function save(values: BeneficiaryValues) {
    const callbacks = {
      onSuccess: () => {
        showSuccess(beneficiary ? 'Beneficiary updated' : 'Beneficiary added');
        onClose();
      },
      onError: (error: unknown) => applyServerErrors(error, Object.keys(beneficiarySchema.shape), setError),
    };
    if (beneficiary) {
      update.mutate({ name: values.name, nickname: values.nickname }, callbacks);
    } else {
      add.mutate(values, callbacks);
    }
  }

  return (
    <Dialog title={beneficiary ? 'Edit beneficiary' : 'Add beneficiary'} onClose={onClose}>
      <Form onSubmit={handleSubmit(save)}>
        <FormError>{errors.root?.message}</FormError>
        <TextField label="Name" error={errors.name?.message} {...register('name')} />
        <TextField label="Nickname (optional)" error={errors.nickname?.message} {...register('nickname')} />
        <TextField
          label="Account number"
          inputMode="numeric"
          autoComplete="off"
          readOnly={beneficiary !== undefined}
          hint={beneficiary ? 'To pay a different account, add a new beneficiary.' : undefined}
          error={errors.accountNumber?.message}
          {...register('accountNumber')}
        />
        <FormActions>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" pending={add.isPending || update.isPending}>
            Save
          </Button>
        </FormActions>
      </Form>
    </Dialog>
  );
}
