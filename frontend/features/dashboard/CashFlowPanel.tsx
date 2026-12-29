import { useId } from 'react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, YAxis } from 'recharts';
import { Card } from '@/components/ui/Card';
import { QueryState } from '@/components/ui/States';
import { useCashFlow } from '@/hooks/useCashFlow';
import { formatDate, formatMoney, formatMonth, formatWholeMoney } from '@/lib/format';
import type { DayTotal } from '@/types/banking';
import styles from './CashFlowPanel.module.scss';
import { toRunningTotal } from './cashFlowSeries';
import { ChartTooltip } from './ChartTooltip';

interface CashFlowPanelProps {
  flow: 'income' | 'spending';
  title: string;
}

const colors = { income: 'var(--color-accent)', spending: 'var(--chart-coral)' };

export function CashFlowPanel({ flow, title }: CashFlowPanelProps) {
  const report = useCashFlow();
  return (
    <Card className={styles.card}>
      <QueryState query={report} skeletonRows={2}>
        {({ month, currency, [flow]: { total, daily } }) => (
          <>
            <div className={styles.summary}>
              <h2>{title}</h2>
              <p className={styles.month}>{formatMonth(month, { month: 'short', year: 'numeric' })}</p>
              <p className={styles.total}>{formatMoney(total, currency)}</p>
            </div>
            {total > 0 && daily.length > 1 && (
              <Sparkline points={toRunningTotal(daily)} currency={currency} color={colors[flow]} />
            )}
          </>
        )}
      </QueryState>
    </Card>
  );
}

function Sparkline({ points, currency, color }: { points: DayTotal[]; currency: string; color: string }) {
  const gradientId = useId();
  return (
    <div className={styles.chart} role="img" aria-label="Running total through the month">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={points} margin={{ top: 6, right: 4, bottom: 4, left: 4 }} accessibilityLayer={false}>
          <defs>
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={color} stopOpacity={0.22} />
              <stop offset="100%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <YAxis hide domain={['dataMin', 'dataMax']} />
          <Tooltip
            cursor={{ stroke: 'var(--color-border)' }}
            allowEscapeViewBox={{ x: true, y: true }}
            content={({ active, payload }) => {
              const point = payload?.[0]?.payload as DayTotal | undefined;
              return active && point ? (
                <ChartTooltip
                  label={`Up to ${formatDate(point.date)}`}
                  value={formatWholeMoney(point.total, currency)}
                />
              ) : null;
            }}
          />
          <Area
            type="monotone"
            dataKey="total"
            stroke={color}
            strokeWidth={4}
            fill={`url(#${gradientId})`}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
