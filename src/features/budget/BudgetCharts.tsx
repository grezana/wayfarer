import React from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GlassCard } from '../../components/glass';
import { formatCurrency } from '../trips/tripCovers';

export interface CategoryChartDatum {
  category: string;
  label: string;
  value: number;
  color: string;
}

export interface DailyChartDatum {
  date: string;
  label: string;
  amount: number;
}

interface BudgetChartsProps {
  currency: string;
  totalSpent: number;
  categoryData: CategoryChartDatum[];
  dailyData: DailyChartDatum[];
}

export const BudgetCharts: React.FC<BudgetChartsProps> = ({
  currency,
  totalSpent,
  categoryData,
  dailyData,
}) => {
  if (categoryData.length === 0) {
    return null;
  }

  const tooltipStyle: React.CSSProperties = {
    borderRadius: 18,
    border: '1px solid var(--tm-dialog-border)',
    background: 'var(--tm-dialog-fill)',
    backdropFilter: 'var(--tm-dialog-blur)',
    WebkitBackdropFilter: 'var(--tm-dialog-blur)',
    color: 'var(--tm-text)',
    boxShadow: 'var(--tm-glass-shadow)',
    fontSize: '13px',
    fontWeight: 600,
    padding: '8px 12px',
  };

  return (
    <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-4 min-w-0 w-full">
      {/* Category Donut Card */}
      <GlassCard padding="lg" className="min-w-0 flex flex-col justify-between">
        <div>
          <span className="tm-label text-[var(--tm-text-secondary)] block mb-1">
            Breakdown
          </span>
          <h3
            className="text-[18px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)]"
            style={{ fontFamily: 'var(--tm-font-heading)' }}
          >
            Spending by Category
          </h3>

          <div className="relative w-full h-[224px] min-w-0 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={64}
                  outerRadius={90}
                  paddingAngle={3}
                  stroke="none"
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => formatCurrency(val, currency)}
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: 'var(--tm-text)' }}
                  labelStyle={{ color: 'var(--tm-text-secondary)' }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-6 text-center">
              <span className="tm-label text-[var(--tm-text-secondary)]">Total</span>
              <span className="tm-numeral text-[17px] font-bold text-[var(--tm-text)] max-w-[116px] truncate mt-0.5">
                {formatCurrency(totalSpent, currency)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 mt-3">
          {categoryData.map((item) => {
            const pct = totalSpent > 0 ? Math.round((item.value / totalSpent) * 100) : 0;
            return (
              <div
                key={item.category}
                className="flex items-center justify-between gap-2 min-w-0"
              >
                <div className="flex items-center gap-2.5 min-w-0 flex-1">
                  <span
                    aria-hidden="true"
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-[13px] font-semibold text-[var(--tm-text)] truncate">
                    {item.label}
                  </span>
                </div>
                <span className="text-[13px] font-bold text-[var(--tm-text)] tabular-nums shrink-0 whitespace-nowrap">
                  {formatCurrency(item.value, currency)}{' '}
                  <span className="text-[12px] font-medium text-[var(--tm-text-secondary)]">
                    ({pct}%)
                  </span>
                </span>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* Daily Spending Bars Card */}
      {dailyData.length > 0 && (
        <GlassCard padding="lg" className="min-w-0 flex flex-col justify-between">
          <div>
            <span className="tm-label text-[var(--tm-text-secondary)] block mb-1">
              Timeline
            </span>
            <h3
              className="text-[18px] font-extrabold tracking-[-0.02em] text-[var(--tm-text)]"
              style={{ fontFamily: 'var(--tm-font-heading)' }}
            >
              Daily Spending
            </h3>
          </div>

          <div className="w-full h-[240px] min-[700px]:h-[270px] mt-4 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 8, right: 8, left: -6, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--tm-glass-border)"
                  strokeOpacity={0.6}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--tm-text-secondary)', fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width={46}
                  tick={{ fill: 'var(--tm-text-secondary)', fontSize: 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--tm-accent-tint)' }}
                  formatter={(val: number) => [formatCurrency(val, currency), 'Spent']}
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: 'var(--tm-text)' }}
                  labelStyle={{ color: 'var(--tm-text-secondary)' }}
                />
                <Bar
                  dataKey="amount"
                  fill="var(--tm-accent)"
                  radius={[10, 10, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </GlassCard>
      )}
    </div>
  );
};
