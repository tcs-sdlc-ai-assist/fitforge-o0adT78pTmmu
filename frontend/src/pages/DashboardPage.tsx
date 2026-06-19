import React from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Card, Alert, EmptyState, LoadingSpinner, Button } from '../components/common';
import { Layout } from '../components/layout';
import { getChartData } from '../api/dashboard';
import { getStreak } from '../api/streaks';
import { getSessions } from '../api/sessions';
import { getDailyMacros } from '../api/meals';
import { getMetrics } from '../api/bodyMetrics';
import type { ChartDataPoint, Session } from '../types';

/* ------------------------------------------------------------------ */
/*  KPI card icon SVGs                                                */
/* ------------------------------------------------------------------ */

const StreakIcon: React.FC = () => (
  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" />
  </svg>
);

const VolumeIcon: React.FC = () => (
  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 5v14M18 5v14M6 9h12M6 15h12M2 5h4M18 5h4M2 19h4M18 19h4" />
  </svg>
);

const CaloriesIcon: React.FC = () => (
  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 12c0-3 2.5-6 2.5-6S17 9 17 12a5 5 0 01-10 0c0-3 2.5-6 2.5-6S12 9 12 12z" />
  </svg>
);

const WeightIcon: React.FC = () => (
  <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="10" />
    <path d="M12 6v6l4 2" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Trend arrow                                                       */
/* ------------------------------------------------------------------ */

const TrendArrowUp: React.FC = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 15l-6-6-6 6" />
  </svg>
);

const TrendArrowDown: React.FC = () => (
  <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

interface KpiCardData {
  label: string;
  value: string;
  trend: 'up' | 'down' | 'neutral';
  trendValue: string;
  icon: React.ReactNode;
  iconBg: string;
  trendColor: string;
}

/* ------------------------------------------------------------------ */
/*  Skeleton components                                               */
/* ------------------------------------------------------------------ */

const KpiSkeleton: React.FC = () => (
  <Card className="animate-pulse">
    <div className="flex items-center gap-4">
      <div className="h-12 w-12 rounded-lg bg-neutral-200" />
      <div className="flex-1 space-y-2">
        <div className="h-3 w-20 rounded bg-neutral-200" />
        <div className="h-6 w-16 rounded bg-neutral-200" />
        <div className="h-3 w-24 rounded bg-neutral-200" />
      </div>
    </div>
  </Card>
);

const ChartSkeleton: React.FC = () => (
  <Card className="animate-pulse">
    <div className="space-y-4">
      <div className="h-5 w-40 rounded bg-neutral-200" />
      <div className="h-64 w-full rounded bg-neutral-200" />
    </div>
  </Card>
);

const ActivitySkeleton: React.FC = () => (
  <Card className="animate-pulse">
    <div className="space-y-4">
      <div className="h-5 w-32 rounded bg-neutral-200" />
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-full bg-neutral-200" />
          <div className="flex-1 space-y-1">
            <div className="h-3 w-3/4 rounded bg-neutral-200" />
            <div className="h-3 w-1/2 rounded bg-neutral-200" />
          </div>
        </div>
      ))}
    </div>
  </Card>
);

/* ------------------------------------------------------------------ */
/*  KPI stat card                                                     */
/* ------------------------------------------------------------------ */

const KpiCard: React.FC<{ data: KpiCardData }> = ({ data }) => {
  const { label, value, trend, trendValue, icon, iconBg, trendColor } = data;

  return (
    <Card>
      <div className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${iconBg}`}
        >
          {icon}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-neutral-500">{label}</p>
          <p className="mt-0.5 text-2xl font-bold text-neutral-900">{value}</p>
          <div className={`mt-1 flex items-center gap-1 text-sm font-medium ${trendColor}`}>
            {trend === 'up' && <TrendArrowUp />}
            {trend === 'down' && <TrendArrowDown />}
            <span>{trendValue}</span>
          </div>
        </div>
      </div>
    </Card>
  );
};

/* ------------------------------------------------------------------ */
/*  Activity row                                                      */
/* ------------------------------------------------------------------ */

const ActivityRow: React.FC<{ session: Session }> = ({ session }) => {
  const formattedDate = new Date(session.date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="flex items-center gap-3 rounded-lg px-2 py-2 transition-colors hover:bg-neutral-50">
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-primary-100 text-primary-600">
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 5v14M18 5v14M6 9h12M6 15h12" />
        </svg>
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-neutral-900">
          Workout Session
        </p>
        <p className="text-xs text-neutral-500">
          {formattedDate} &middot; {session.total_volume.toLocaleString()} kg volume
        </p>
      </div>
      <span
        role="status"
        className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${
          session.completed
            ? 'bg-green-100 text-green-700'
            : 'bg-yellow-100 text-yellow-700'
        }`}
      >
        {session.completed ? 'Completed' : 'In Progress'}
      </span>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function computeTrend(data: ChartDataPoint[]): { direction: 'up' | 'down' | 'neutral'; pct: string } {
  if (data.length < 2) {
    return { direction: 'neutral', pct: '0%' };
  }
  const first = data[0].value;
  const last = data[data.length - 1].value;
  if (first === 0) {
    return { direction: last > 0 ? 'up' : 'neutral', pct: '0%' };
  }
  const change = ((last - first) / Math.abs(first)) * 100;
  const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';
  return { direction, pct: `${Math.abs(change).toFixed(1)}%` };
}

/* ------------------------------------------------------------------ */
/*  Main page                                                         */
/* ------------------------------------------------------------------ */

const DashboardPage: React.FC = () => {
  const today = new Date().toISOString().slice(0, 10);

  /* ---- Queries ---- */

  const streakQuery = useQuery({
    queryKey: ['streak'],
    queryFn: getStreak,
  });

  const weightChartQuery = useQuery({
    queryKey: ['chart', 'weight', '1m'],
    queryFn: () => getChartData({ chart_type: 'weight', period: '1m' }),
  });

  const volumeChartQuery = useQuery({
    queryKey: ['chart', 'volume', '1w'],
    queryFn: () => getChartData({ chart_type: 'volume', period: '1w' }),
  });

  const macrosQuery = useQuery({
    queryKey: ['dailyMacros', today],
    queryFn: () => getDailyMacros(today),
  });

  const bodyMetricsQuery = useQuery({
    queryKey: ['bodyMetrics', 'latest'],
    queryFn: () => getMetrics({ page: 1 }),
  });

  const sessionsQuery = useQuery({
    queryKey: ['sessions', 'recent'],
    queryFn: () => getSessions({ page: 1, page_size: 5 }),
  });

  /* ---- Derived state ---- */

  const isLoading =
    streakQuery.isLoading ||
    weightChartQuery.isLoading ||
    volumeChartQuery.isLoading ||
    macrosQuery.isLoading ||
    bodyMetricsQuery.isLoading ||
    sessionsQuery.isLoading;

  const hasError =
    streakQuery.isError ||
    weightChartQuery.isError ||
    volumeChartQuery.isError ||
    macrosQuery.isError ||
    bodyMetricsQuery.isError ||
    sessionsQuery.isError;

  const handleRetry = () => {
    if (streakQuery.isError) streakQuery.refetch();
    if (weightChartQuery.isError) weightChartQuery.refetch();
    if (volumeChartQuery.isError) volumeChartQuery.refetch();
    if (macrosQuery.isError) macrosQuery.refetch();
    if (bodyMetricsQuery.isError) bodyMetricsQuery.refetch();
    if (sessionsQuery.isError) sessionsQuery.refetch();
  };

  /* ---- KPI data ---- */

  const currentStreak = streakQuery.data?.current_streak ?? 0;

  const weeklyVolume = volumeChartQuery.data?.data ?? [];
  const totalVolume = weeklyVolume.reduce((sum, pt) => sum + pt.value, 0);
  const volumeTrend = computeTrend(weeklyVolume);

  const dailyCalories = macrosQuery.data?.totals?.calories ?? 0;

  const latestMetric = bodyMetricsQuery.data?.items?.[0];
  const currentWeight = latestMetric?.weight ?? 0;

  const weightData = weightChartQuery.data?.data ?? [];
  const weightTrend = computeTrend(weightData);

  const kpiCards: KpiCardData[] = [
    {
      label: 'Current Streak',
      value: `${currentStreak} days`,
      trend: currentStreak > 0 ? 'up' : 'neutral',
      trendValue: currentStreak > 0 ? 'Active' : 'Start today',
      icon: <StreakIcon />,
      iconBg: 'bg-warning/10 text-warning',
      trendColor: currentStreak > 0 ? 'text-success' : 'text-neutral-400',
    },
    {
      label: 'Weekly Volume',
      value: `${totalVolume.toLocaleString()} kg`,
      trend: volumeTrend.direction,
      trendValue: volumeTrend.pct,
      icon: <VolumeIcon />,
      iconBg: 'bg-primary-100 text-primary-600',
      trendColor:
        volumeTrend.direction === 'up'
          ? 'text-success'
          : volumeTrend.direction === 'down'
            ? 'text-error'
            : 'text-neutral-400',
    },
    {
      label: 'Daily Calories',
      value: `${dailyCalories.toLocaleString()} kcal`,
      trend: dailyCalories > 0 ? 'up' : 'neutral',
      trendValue: dailyCalories > 0 ? 'Logged' : 'Not logged',
      icon: <CaloriesIcon />,
      iconBg: 'bg-secondary-100 text-secondary-600',
      trendColor: dailyCalories > 0 ? 'text-success' : 'text-neutral-400',
    },
    {
      label: 'Body Weight',
      value: currentWeight > 0 ? `${currentWeight} kg` : '—',
      trend: weightTrend.direction,
      trendValue: weightTrend.pct,
      icon: <WeightIcon />,
      iconBg: 'bg-info/10 text-info',
      trendColor:
        weightTrend.direction === 'up'
          ? 'text-error'
          : weightTrend.direction === 'down'
            ? 'text-success'
            : 'text-neutral-400',
    },
  ];

  const recentSessions = sessionsQuery.data?.items ?? [];

  /* ---- Render ---- */

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Dashboard</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Your fitness overview at a glance.
          </p>
        </div>

        {/* Error banner */}
        {hasError && (
          <Alert variant="error" title="Failed to load dashboard data">
            <div className="flex items-center gap-3">
              <span>Some data could not be fetched. Please try again.</span>
              <Button variant="danger" size="sm" onClick={handleRetry}>
                Retry
              </Button>
            </div>
          </Alert>
        )}

        {/* KPI cards */}
        {isLoading ? (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <KpiSkeleton key={i} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {kpiCards.map((kpi) => (
              <KpiCard key={kpi.label} data={kpi} />
            ))}
          </div>
        )}

        {/* Chart + Activity feed */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Weight trend chart — spans 2 cols */}
          <div className="lg:col-span-2">
            {isLoading ? (
              <ChartSkeleton />
            ) : weightData.length === 0 ? (
              <Card>
                <EmptyState
                  title="No weight data yet"
                  description="Log your body weight to see trends over time."
                  icon={
                    <svg className="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3 3v18h18" />
                      <path d="M7 16l4-4 4 4 5-6" />
                    </svg>
                  }
                />
              </Card>
            ) : (
              <Card
                header={
                  <h3 className="text-base font-semibold text-neutral-900">
                    Weight Trend
                  </h3>
                }
              >
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={weightData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        dataKey="date"
                        tickFormatter={formatDate}
                        tick={{ fontSize: 12, fill: '#6b7280' }}
                        axisLine={{ stroke: '#d1d5db' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={['auto', 'auto']}
                        tick={{ fontSize: 12, fill: '#6b7280' }}
                        axisLine={{ stroke: '#d1d5db' }}
                        tickLine={false}
                        unit=" kg"
                      />
                      <Tooltip
                        labelFormatter={formatDate}
                        formatter={(val: number) => [`${val} kg`, 'Weight']}
                        contentStyle={{
                          borderRadius: '0.5rem',
                          border: '1px solid #e5e7eb',
                          boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={{ r: 3, fill: '#2563eb' }}
                        activeDot={{ r: 5, fill: '#2563eb' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            )}
          </div>

          {/* Recent activity feed */}
          <div className="lg:col-span-1">
            {isLoading ? (
              <ActivitySkeleton />
            ) : recentSessions.length === 0 ? (
              <Card>
                <EmptyState
                  title="No recent activity"
                  description="Complete a workout session to see your activity here."
                  icon={
                    <svg className="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12 8v4l3 3" />
                      <circle cx="12" cy="12" r="10" />
                    </svg>
                  }
                />
              </Card>
            ) : (
              <Card
                header={
                  <h3 className="text-base font-semibold text-neutral-900">
                    Recent Activity
                  </h3>
                }
              >
                <div className="divide-y divide-neutral-100">
                  {recentSessions.map((session) => (
                    <ActivityRow key={session.id} session={session} />
                  ))}
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default DashboardPage;
