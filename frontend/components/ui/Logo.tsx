import { appConfig } from '@/data';
import styles from './Logo.module.scss';

interface LogoProps {
  size?: string;
  markOnly?: boolean;
}

export function LogoMark({ size = '2.5rem' }: { size?: string }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 48 48">
      <circle cx="24" cy="24" r="24" className={styles.disc} />
      <path d="M17 13v22M31 13v22" className={styles.stem} />
      <path d="M17 24h14" className={styles.bar} />
    </svg>
  );
}

export function Logo({ size, markOnly = false }: LogoProps) {
  return (
    <span className={styles.logo}>
      <LogoMark size={size} />
      <span className={markOnly ? 'visuallyHidden' : styles.name}>{appConfig.name}</span>
    </span>
  );
}
