import type { CSSProperties } from 'react';
import { goalColors } from '@/data';
import { getInitials } from '@/lib/format';
import styles from './Avatar.module.scss';

interface AvatarProps {
  name: string;
  size?: string;
}

function colorFor(name: string): string {
  const hash = [...name].reduce((value, character) => (value * 31 + (character.codePointAt(0) ?? 0)) % 997, 0);
  return goalColors[hash % goalColors.length] ?? 'var(--chart-teal)';
}

export function Avatar({ name, size = '2.9rem' }: AvatarProps) {
  const style = { '--avatar-size': size, '--avatar-color': colorFor(name) } as CSSProperties;
  return (
    <span aria-hidden className={styles.avatar} style={style}>
      {getInitials(name)}
    </span>
  );
}
