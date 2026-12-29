'use client';

import { X } from 'lucide-react';
import { useEffect, useId, useRef, type ReactNode } from 'react';
import { getErrorMessage } from '@/services/api-error';
import { Button } from './Button';
import styles from './Dialog.module.scss';
import { FormError } from './Form';

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Dialog({ title, onClose, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className={styles.panel}>
        <header className={styles.header}>
          <h2 id={titleId}>{title}</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="Close">
            <X aria-hidden width="1.25rem" height="1.25rem" />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  );
}

export function MutationError({ error }: { error: unknown }) {
  return error ? <FormError>{getErrorMessage(error)}</FormError> : null;
}

interface ConfirmDialogProps {
  title: string;
  confirmLabel: string;
  tone?: 'primary' | 'danger';
  pending?: boolean;
  error?: unknown;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}

export function ConfirmDialog({
  title, confirmLabel, tone = 'primary', pending, error, onConfirm, onClose, children,
}: ConfirmDialogProps) {
  return (
    <Dialog title={title} onClose={onClose}>
      <div className={styles.body}>
        {children}
        <MutationError error={error} />
      </div>
      <footer className={styles.footer}>
        <Button variant="secondary" onClick={onClose} disabled={pending}>
          Cancel
        </Button>
        <Button variant={tone} onClick={onConfirm} pending={pending}>
          {confirmLabel}
        </Button>
      </footer>
    </Dialog>
  );
}
