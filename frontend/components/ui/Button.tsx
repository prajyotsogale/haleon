import Link from 'next/link';
import type { ComponentProps } from 'react';
import { classNames } from '@/lib/classNames';
import styles from './Button.module.scss';

interface ButtonStyle {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'md' | 'sm';
  fullWidth?: boolean;
}

type ButtonProps = ComponentProps<'button'> & ButtonStyle & { pending?: boolean };
type ButtonLinkProps = ComponentProps<typeof Link> & ButtonStyle;

function buttonClass({ variant = 'primary', size = 'md', fullWidth }: ButtonStyle, className?: string) {
  return classNames(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, className);
}

export function Button({
  variant, size, fullWidth, pending = false, className, disabled, children, type = 'button', ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={buttonClass({ variant, size, fullWidth }, className)}
    >
      {pending && <span aria-hidden className={styles.spinner} />}
      {children}
    </button>
  );
}

export function ButtonLink({ variant, size, fullWidth, className, ...props }: ButtonLinkProps) {
  return <Link {...props} className={buttonClass({ variant, size, fullWidth }, className?.toString())} />;
}
