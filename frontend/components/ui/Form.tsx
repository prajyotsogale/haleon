import type { ComponentProps, ReactNode } from 'react';
import styles from './Form.module.scss';

export function Form(props: ComponentProps<'form'>) {
  return <form noValidate {...props} className={styles.form} />;
}

export function FormRow({ children }: { children: ReactNode }) {
  return <div className={styles.row}>{children}</div>;
}

export function FormActions({ children }: { children: ReactNode }) {
  return <div className={styles.actions}>{children}</div>;
}

export function FormError({ children }: { children?: ReactNode }) {
  return children ? (
    <p role="alert" className={styles.error}>
      {children}
    </p>
  ) : null;
}
