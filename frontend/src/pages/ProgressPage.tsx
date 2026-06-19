import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import clsx from 'clsx';
import { Card, Alert, LoadingSpinner, Button } from '../components/common';
import { ChartCard } from '../components/progress/ChartCard';
import { Layout } from '../components/layout';
import { getChartData } from '../api/dashboard';
import type { ChartType, TimeRange } from '../types';

interface TabOption {
  id: ChartType;
  label: string;
}

const chartTabs: TabOption[] = [
  { id: 'strength', label: 'Strength' },
  { id: 'volume', label: 'Volume' },
  { id: 'weight', label: 'Weight' },
  { id: 'macros', label: 'Macros' },
];

interface TimeRangeOption {
  id: TimeRange;
  label: string;
}

const timeRangeOptions: TimeRangeOption[] = [
  { id: '1w', label: '1W' },
  { id: '1m', label: '1M' },
  { id: '3m', label: '3M' },
  { id: '6m', label: '6M' },
  { id: '1y', label: '1Y' },
];

const chartTitleMap: Record<ChartType, string> = {
  strength: 'Strength Progress',
  volume: 'Volume Progress',
  weight: 'Weight Progress',
  macros: 'Macros Progress',
};

const ProgressPage: React.FC = () => {
  const [chartType, setChartType] = useState<ChartType>('strength');
  const [period, setPeriod] = useState<TimeRange>('1m');

  const {
    data: chartData,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['chart', chartType, period],
    queryFn: () => getChartData({ chart_type: chartType, period }),
  });

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-neutral-900">Progress</h1>
          <p className="mt-1 text-sm text-neutral-500">
            Track your fitness metrics over time.
          </p>
        </div>

        {/* Controls */}
        <Card>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Chart type tabs */}
            <div role="tablist" className="flex border-b border-gray-200">
              {chartTabs.map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  id={`tab-${tab.id}`}
                  aria-selected={chartType === tab.id}
                  aria-controls="chart-panel"
                  onClick={() => setChartType(tab.id)}
                  className={clsx(
                    'px-4 py-2 text-sm font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-inset -mb-px',
                    chartType === tab.id
                      ? 'border-b-2 border-primary-600 text-primary-600'
                      : 'text-gray-500 hover:text-gray-700 hover:border-b-2 hover:border-gray-300'
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Time range selector */}
            <div className="flex items-center gap-1 rounded-lg bg-neutral-100 p-1" role="group" aria-label="Time range">
              {timeRangeOptions.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPeriod(option.id)}
                  className={clsx(
                    'rounded-md px-3 py-1.5 text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-1',
                    period === option.id
                      ? 'bg-white text-primary-600 shadow-card'
                      : 'text-neutral-600 hover:text-neutral-900'
                  )}
                  aria-pressed={period === option.id}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </Card>

        {/* Chart content */}
        <div
          role="tabpanel"
          id="chart-panel"
          aria-labelledby={`tab-${chartType}`}
        >
          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <LoadingSpinner size="lg" />
              <span className="sr-only">Loading chart data</span>
            </div>
          )}

          {isError && (
            <Alert variant="error" title="Failed to load chart data">
              <div className="flex items-center gap-3">
                <span>
                  {error instanceof Error
                    ? error.message
                    : 'An unexpected error occurred. Please try again.'}
                </span>
                <Button variant="danger" size="sm" onClick={() => refetch()}>
                  Retry
                </Button>
              </div>
            </Alert>
          )}

          {!isLoading && !isError && chartData && (
            <ChartCard
              title={chartTitleMap[chartType]}
              data={chartData.data}
              type={chartType}
            />
          )}
        </div>
      </div>
    </Layout>
  );
};

export default ProgressPage;
