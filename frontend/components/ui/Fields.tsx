import { ChevronDown } from 'lucide-react';
import { useId, type ComponentProps, type ReactNode } from 'react';
import { classNames } from '@/lib/classNames';
import styles from './Fields.module.scss';

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  hideLabel?: boolean;
}

interface FieldShellProps extends FieldProps {
  id: string;
  className?: string;
  children: ReactNode;
}

function FieldShell({ id, label, error, hint, hideLabel, className, children }: FieldShellProps) {
  return (
    <div className={classNames(styles.field, className)}>
      <label htmlFor={id} className={hideLabel ? 'visuallyHidden' : styles.label}>
        {label}
      </label>
      {children}
      {(error || hint) && (
        <p id={`${id}-message`} className={error ? styles.error : styles.hint}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

function describe(id: string, { error, hint }: Pick<FieldProps, 'error' | 'hint'>) {
  return {
    id,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error || hint ? `${id}-message` : undefined,
  };
}

export function TextField({
  label, error, hint, hideLabel, className, ...props
}: FieldProps & ComponentProps<'input'>) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, error, hint, hideLabel, className }}>
      <input {...props} {...describe(id, { error, hint })} className={styles.control} />
    </FieldShell>
  );
}

export function SelectField({
  label, error, hint, hideLabel, className, children, ...props
}: FieldProps & ComponentProps<'select'>) {
  const id = useId();
  return (
    <FieldShell {...{ id, label, error, hint, hideLabel, className }}>
      <span className={styles.select}>
        <select {...props} {...describe(id, { error, hint })} className={styles.control}>
          {children}
        </select>
        <ChevronDown aria-hidden width="1.1rem" height="1.1rem" />
      </span>
    </FieldShell>
  );
}

export function CheckboxField({ label, ...props }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className={styles.checkbox}>
      <input {...props} type="checkbox" />
      {label}
    </label>
  );
}
