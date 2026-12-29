'use client';

import { CircleAlert, CircleCheck } from 'lucide-react';
import { createContext, use, useCallback, useMemo, useState, type ReactNode } from 'react';
import { classNames } from '@/lib/classNames';
import { getErrorMessage } from '@/services/api-error';
import styles from './ToastProvider.module.scss';

const VISIBLE_MS = 5000;

interface Toast {
  id: string;
  tone: 'success' | 'error';
  message: string;
}

interface ToastApi {
  showSuccess: (message: string) => void;
  showError: (error: unknown) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const show = useCallback((tone: Toast['tone'], message: string) => {
    const id = crypto.randomUUID();
    setToasts((current) => [...current, { id, tone, message }]);
    setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), VISIBLE_MS);
  }, []);

  const api = useMemo<ToastApi>(
    () => ({
      showSuccess: (message) => show('success', message),
      showError: (error) => show('error', getErrorMessage(error)),
    }),
    [show],
  );

  return (
    <ToastContext value={api}>
      {children}
      <div role="status" aria-live="polite" className={styles.region}>
        {toasts.map(({ id, tone, message }) => (
          <p key={id} className={classNames(styles.toast, styles[tone])}>
            {tone === 'success' ? <CircleCheck aria-hidden /> : <CircleAlert aria-hidden />}
            {message}
          </p>
        ))}
      </div>
    </ToastContext>
  );
}

export function useToast(): ToastApi {
  const api = use(ToastContext);
  if (!api) {
    throw new Error('useToast must be used inside ToastProvider');
  }
  return api;
}
