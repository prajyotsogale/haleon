import styles from './ChartTooltip.module.scss';

export function ChartTooltip({ label, value }: { label: string; value: string }) {
  return (
    <div className={styles.tooltip}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
