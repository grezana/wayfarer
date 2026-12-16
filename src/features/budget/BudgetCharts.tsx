import React, { useEffect, useState } from 'react';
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
import { EL05Card } from '../../components/glass';
import { usePrivacyMode } from '../../db/settingsStorage';
import { formatCurrency, splitFormattedCurrency } from '../trips/tripCovers';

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
  const { effectiveHidden, maskMoney } = usePrivacyMode();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 699px)').matches : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 699px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    window.addEventListener('orientationchange', update);
    window.addEventListener('resize', update);
    return () => {
      mq.removeEventListener('change', update);
      window.removeEventListener('orientationchange', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  if (categoryData.length === 0) {
    return null;
  }

  const tooltipStyle: React.CSSProperties = {
    borderRadius: 'var(--r-card)',
    border: 'none',
    background: 'var(--g-dialog)',
    backdropFilter: 'blur(var(--blur-sheet)) saturate(1.7)',
    WebkitBackdropFilter: 'blur(var(--blur-sheet)) saturate(1.7)',
    color: 'var(--ct)',
    boxShadow: 'inset 0 0 0 1px var(--rim), 0 6px 20px rgba(0,0,0,.22), 0 2px 6px rgba(0,0,0,.14)',
    fontFamily: 'var(--font)',
    fontSize: '12px',
    fontWeight: 600,
    padding: '7px 10px',
  };

  const totalParts = splitFormattedCurrency(totalSpent, currency);

  return (
    <div className="grid grid-cols-1 min-[700px]:grid-cols-2 gap-3 min-[700px]:gap-4 min-w-0 w-full">
      {/* Category Donut Card (EL-05) */}
      <EL05Card className="min-w-0 flex flex-col justify-between max-[699px]:!p-3.5">
        <div className="min-w-0">
          <span className="caption font-bold uppercase tracking-wide block mb-0.5 min-[700px]:mb-1">
            Breakdown
          </span>
          <h3 className="label text-[var(--ct)] max-[699px]:!text-[15px] leading-tight">
            Spending by Category
          </h3>

          {/* Mobile (<700px): compact horizontal Donut + Legend; >=700px: spacious stacked Donut */}
          <div className="mt-2.5 min-[700px]:mt-2 flex flex-row min-[700px]:flex-col items-center min-[700px]:items-stretch gap-3 min-[700px]:gap-0">
            <div className="relative w-[124px] h-[124px] min-[700px]:w-full min-[700px]:h-[224px] shrink-0 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    dataKey="value"
                    nameKey="label"
                    cx="50%"
                    cy="50%"
                    innerRadius={isMobile ? 39 : 64}
                    outerRadius={isMobile ? 55 : 90}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {categoryData.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: number) => maskMoney(formatCurrency(val, currency))}
                    contentStyle={tooltipStyle}
                    itemStyle={{ color: 'var(--ct)' }}
                    labelStyle={{ color: 'var(--ct2)' }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none px-3 min-[700px]:px-5 text-center">
                <span className="caption font-bold uppercase tracking-wide max-[699px]:!text-[9px]">
                  Total
                </span>
                <span className="text-[9px] min-[700px]:text-[10.5px] font-bold text-[var(--ct2)] tracking-[0.03em] mt-0.5 leading-none">
                  {totalParts.currencyLabel}
                </span>
                <span
                  style={{
                    fontSize: isMobile
                      ? (effectiveHidden ? 4 : totalParts.numberText.length) >= 9
                        ? '11.5px'
                        : '13px'
                      : (effectiveHidden ? 4 : totalParts.numberText.length) >= 10
                        ? '14px'
                        : (effectiveHidden ? 4 : totalParts.numberText.length) >= 8
                          ? '16px'
                          : '18px',
                  }}
                  className="font-extrabold tabular-nums text-[var(--ct)] max-w-[74px] min-[700px]:max-w-[116px] truncate mt-0.5 leading-tight"
                >
                  {effectiveHidden ? '••••' : totalParts.numberText}
                </span>
              </div>
            </div>

            <div className="flex-1 min-w-0 flex flex-col gap-1.5 min-[700px]:gap-2.5 min-[700px]:mt-3 w-full">
              {categoryData.map((item) => {
                const pct = totalSpent > 0 ? Math.round((item.value / totalSpent) * 100) : 0;
                return (
                  <div key={item.category} className="min-w-0">
                    <div className="flex items-center justify-between gap-2 min-w-0">
                      <div className="flex items-center gap-1.5 min-[700px]:gap-2.5 min-w-0 flex-1">
                        <span
                          aria-hidden="true"
                          className="w-2 h-2 min-[700px]:w-2.5 min-[700px]:h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="text-[11.5px] min-[700px]:text-[13px] font-semibold text-[var(--ct)] truncate">
                          {item.label}
                        </span>
                      </div>
                      <span className="text-[11.5px] min-[700px]:text-[13px] font-bold text-[var(--ct)] tabular-nums shrink-0 whitespace-nowrap">
                        <span className="hidden min-[700px]:inline">
                          {maskMoney(formatCurrency(item.value, currency))}{' '}
                          <span className="caption font-medium">({pct}%)</span>
                        </span>
                        <span className="min-[700px]:hidden">{pct}%</span>
                      </span>
                    </div>
                    <div className="min-[700px]:hidden pl-3.5 text-[10.5px] font-medium text-[var(--ct2)] tabular-nums leading-tight truncate">
                      {maskMoney(formatCurrency(item.value, currency))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </EL05Card>

      {/* Daily Spending Bars Card (EL-05) */}
      {dailyData.length > 0 && (
        <EL05Card className="min-w-0 flex flex-col justify-between max-[699px]:!p-3.5">
          <div>
            <span className="caption font-bold uppercase tracking-wide block mb-0.5 min-[700px]:mb-1">
              Timeline
            </span>
            <h3 className="label text-[var(--ct)] max-[699px]:!text-[15px] leading-tight">
              Daily Spending
            </h3>
          </div>

          <div className="w-full h-[156px] min-[700px]:h-[270px] mt-2.5 min-[700px]:mt-4 min-w-0">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 6, right: 6, left: -8, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="var(--divider)"
                  strokeOpacity={0.7}
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: 'var(--ct2)', fontSize: isMobile ? 10 : 11, fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width={isMobile ? 38 : 46}
                  tick={
                    effectiveHidden
                      ? false
                      : { fill: 'var(--ct2)', fontSize: isMobile ? 10 : 11, fontWeight: 600 }
                  }
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--surface)' }}
                  formatter={(val: number) => [maskMoney(formatCurrency(val, currency)), 'Spent']}
                  contentStyle={tooltipStyle}
                  itemStyle={{ color: 'var(--ct)' }}
                  labelStyle={{ color: 'var(--ct2)' }}
                />
                <Bar
                  dataKey="amount"
                  fill="var(--accent)"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={isMobile ? 28 : 36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </EL05Card>
      )}
    </div>
  );
};
