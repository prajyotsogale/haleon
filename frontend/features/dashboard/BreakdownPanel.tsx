import { useState, type CSSProperties } from 'react';
import { Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { Card } from '@/components/ui/Card';
import { SegmentedControl } from '@/components/ui/SegmentedControl';
import { EmptyState, QueryState } from '@/components/ui/States';
import { appConfig, categories, type DashboardContent } from '@/data';
import { useCashFlow } from '@/hooks/useCashFlow';
import { formatMoney, formatMonth, formatShare } from '@/lib/format';
import styles from './BreakdownPanel.module.scss';
import { toSlices, type Slice } from './cashFlowSeries';
import { ChartTooltip } from './ChartTooltip';

type Flow = 'spending' | 'income';

const flows: { value: Flow; label: string }[] = [
  { value: 'spending', label: 'Spending' },
  { value: 'income', label: 'Deposits' },
];

const other = { label: 'Other', color: 'var(--chart-slate)' };

function present({ category }: Slice) {
  return category === 'OTHER' ? other : categories[category];
}

export function BreakdownPanel({ content, className }: { content: DashboardContent; className?: string }) {
  const [flow, setFlow] = useState<Flow>('spending');
  const report = useCashFlow();
  const month = report.data && formatMonth(report.data.month, { month: 'long' });

  return (
    <Card
      title={month ? `${content.breakdown} ${month}` : content.breakdown}
      className={className}
      action={<SegmentedControl label="Show" options={flows} value={flow} onChange={setFlow} />}
    >
      <QueryState query={report}>
        {({ currency, [flow]: { total, categories: totals } }) =>
          total === 0 ? (
            <EmptyState title={flow === 'spending' ? 'No spending this month' : 'No deposits this month'} />
          ) : (
            <Breakdown
              slices={toSlices(totals, total, appConfig.dashboard.breakdownCategories)}
              label={flow === 'spending' ? 'Total spending' : 'Total deposits'}
              total={total}
              currency={currency}
            />
          )
        }
      </QueryState>
    </Card>
  );
}

interface BreakdownProps {
  slices: Slice[];
  label: string;
  total: number;
  currency: string;
}

function Breakdown({ slices, label, total, currency }: BreakdownProps) {
  return (
    <div className={styles.content}>
      <div className={styles.chart}>
        <div className={styles.total}>
          <span>{label}</span>
          <strong>{formatMoney(total, currency)}</strong>
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer={false}>
            <Pie
              data={slices.map((slice) => ({ ...slice, fill: present(slice).color }))}
              dataKey="total"
              nameKey="category"
              innerRadius="79%"
              outerRadius="100%"
              startAngle={90}
              endAngle={-270}
              paddingAngle={slices.length > 1 ? 3 : 0}
              cornerRadius={8}
              stroke="none"
              isAnimationActive={false}
              rootTabIndex={-1}
            />
            <Tooltip
              allowEscapeViewBox={{ x: true, y: true }}
              content={({ active, payload }) => {
                const slice = payload?.[0]?.payload as Slice | undefined;
                return active && slice ? (
                  <ChartTooltip label={present(slice).label} value={formatMoney(slice.total, currency)} />
                ) : null;
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <ul className={styles.legend}>
        {slices.map((slice) => (
          <li key={slice.category} style={{ '--slice-color': present(slice).color } as CSSProperties}>
            {present(slice).label} <strong>{formatShare(slice.share)}</strong>
            <span className="visuallyHidden">{formatMoney(slice.total, currency)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
