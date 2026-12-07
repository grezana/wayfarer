import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Stack,
  Typography,
  useTheme,
} from '@mui/material';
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
  const theme = useTheme();

  if (categoryData.length === 0) {
    return null;
  }

  return (
    <Stack spacing={2} sx={{ minWidth: 0, width: '100%' }}>
      <Card sx={{ minWidth: 0, overflow: 'hidden', borderRadius: '26px' }}>
        <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
          <Typography variant="subtitle1" fontWeight={700} sx={{ fontSize: '1.08rem' }}>
            Spending by Category
          </Typography>

          <Box sx={{ position: 'relative', width: '100%', height: 224, minWidth: 0, mt: 0.5 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryData}
                  dataKey="value"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={88}
                  paddingAngle={3}
                  stroke="none"
                >
                  {categoryData.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: number) => formatCurrency(val, currency)}
                  contentStyle={{
                    borderRadius: 16,
                    border: theme.glass.border,
                    background: theme.glass.elevatedBg,
                    backdropFilter: theme.glass.menuBackdrop,
                    WebkitBackdropFilter: theme.glass.menuBackdrop,
                    color: theme.palette.text.primary,
                    boxShadow: theme.glass.shadow,
                    fontSize: '0.82rem',
                    fontWeight: 600,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <Box
              sx={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                px: 4,
                textAlign: 'center',
              }}
            >
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={700}
                sx={{ fontSize: '0.68rem', letterSpacing: '0.07em' }}
              >
                TOTAL
              </Typography>
              <Typography
                variant="subtitle2"
                fontWeight={800}
                noWrap
                sx={{
                  maxWidth: 114,
                  fontSize: '0.94rem',
                  fontVariantNumeric: 'tabular-nums',
                  mt: 0.15,
                }}
              >
                {formatCurrency(totalSpent, currency)}
              </Typography>
            </Box>
          </Box>

          <Stack spacing={1.15} sx={{ mt: 1 }}>
            {categoryData.map((item) => {
              const pct = totalSpent > 0 ? Math.round((item.value / totalSpent) * 100) : 0;
              return (
                <Box
                  key={item.category}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 1,
                    minWidth: 0,
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.15, minWidth: 0, flex: 1 }}>
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        bgcolor: item.color,
                        flexShrink: 0,
                      }}
                    />
                    <Typography variant="body2" fontWeight={500} noWrap>
                      {item.label}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    fontWeight={700}
                    sx={{
                      flexShrink: 0,
                      whiteSpace: 'nowrap',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {formatCurrency(item.value, currency)}{' '}
                    <Typography
                      component="span"
                      variant="caption"
                      color="text.secondary"
                      sx={{ fontWeight: 500, fontSize: '0.82rem', fontVariantNumeric: 'tabular-nums' }}
                    >
                      ({pct}%)
                    </Typography>
                  </Typography>
                </Box>
              );
            })}
          </Stack>
        </CardContent>
      </Card>

      {dailyData.length > 0 && (
        <Card sx={{ minWidth: 0, overflow: 'hidden', borderRadius: '26px' }}>
          <CardContent sx={{ p: { xs: 2.25, sm: 2.5 }, '&:last-child': { pb: { xs: 2.25, sm: 2.5 } } }}>
            <Typography variant="subtitle1" fontWeight={700} gutterBottom sx={{ fontSize: '1.08rem' }}>
              Daily Spending
            </Typography>

            <Box sx={{ width: '100%', height: 210, mt: 1, minWidth: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dailyData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke={theme.palette.divider}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: theme.palette.text.secondary, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    width={42}
                    tick={{ fill: theme.palette.text.secondary, fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: theme.palette.action.hover }}
                    formatter={(val: number) => [formatCurrency(val, currency), 'Spent']}
                    contentStyle={{
                      borderRadius: 16,
                      border: theme.glass.border,
                      background: theme.glass.elevatedBg,
                      backdropFilter: theme.glass.menuBackdrop,
                      WebkitBackdropFilter: theme.glass.menuBackdrop,
                      color: theme.palette.text.primary,
                      boxShadow: theme.glass.shadow,
                      fontSize: '0.82rem',
                      fontWeight: 600,
                    }}
                  />
                  <Bar
                    dataKey="amount"
                    fill={theme.palette.primary.main}
                    radius={[10, 10, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
};
