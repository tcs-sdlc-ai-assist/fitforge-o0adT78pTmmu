import React from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import type { ChartDataPoint, ChartType } from '../../types';
import { Card, EmptyState } from '../common';

export interface ChartCardProps {
  title: string;
  data: ChartDataPoint[];
  type: ChartType;
  isLoading?: boolean;
}

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

const tooltipStyle = {
  borderRadius: '0.5rem',
  border: '1px solid #e5e7eb',
  boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)',
};

const chartLabelMap: Record<ChartType, string> = {
  strength: 'Est. 1RM (kg)',
  volume: 'Volume (kg)',
  weight: 'Weight (kg)',
  macros: 'Calories (kcal)',
};

const chartColorMap: Record<ChartType, string> = {
  strength: '#2563eb',
  volume: '#0d9488',
  weight: '#3b82f6',
  macros: '#14b8a6',
};

const ChartSkeleton: React.FC = () => (
  <div className="animate-pulse space-y-4">
    <div className="h-5 w-40 rounded bg-neutral-200" />
    <div className="h-64 w-full rounded bg-neutral-200" />
  </div>
);

const renderChart = (data: ChartDataPoint[], type: ChartType) => {
  const color = chartColorMap[type];
  const label = chartLabelMap[type];

  const commonXAxis = (
    <XAxis
      dataKey="date"
      tickFormatter={formatDate}
      tick={{ fontSize: 12, fill: '#6b7280' }}
      axisLine={{ stroke: '#d1d5db' }}
      tickLine={false}
    />
  );

  const commonYAxis = (
    <YAxis
      domain={['auto', 'auto']}
      tick={{ fontSize: 12, fill: '#6b7280' }}
      axisLine={{ stroke: '#d1d5db' }}
      tickLine={false}
    />
  );

  const commonGrid = <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />;

  const commonTooltip = (
    <Tooltip
      labelFormatter={formatDate}
      formatter={(val: number) => [`${val}`, label]}
      contentStyle={tooltipStyle}
    />
  );

  switch (type) {
    case 'strength':
    case 'weight':
      return (
        <LineChart data={data}>
          {commonGrid}
          {commonXAxis}
          {commonYAxis}
          {commonTooltip}
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={2}
            dot={{ r: 3, fill: color }}
            activeDot={{ r: 5, fill: color }}
          />
        </LineChart>
      );
    case 'volume':
      return (
        <BarChart data={data}>
          {commonGrid}
          {commonXAxis}
          {commonYAxis}
          {commonTooltip}
          <Bar dataKey="value" fill={color} radius={[4, 4, 0, 0]} />
        </BarChart>
      );
    case 'macros':
      return (
        <AreaChart data={data}>
          {commonGrid}
          {commonXAxis}
          {commonYAxis}
          {commonTooltip}
          <Area
            type="monotone"
            dataKey="value"
            stroke={color}
            fill={color}
            fillOpacity={0.15}
            strokeWidth={2}
          />
        </AreaChart>
      );
    default:
      return null;
  }
};

export const ChartCard: React.FC<ChartCardProps> = ({
  title,
  data,
  type,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <Card>
        <ChartSkeleton />
      </Card>
    );
  }

  if (data.length === 0) {
    return (
      <Card>
        <EmptyState
          title={`No ${title.toLowerCase()} data`}
          description="Start tracking to see your progress here."
          icon={
            <svg
              className="h-10 w-10"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M3 3v18h18" />
              <path d="M7 16l4-4 4 4 5-6" />
            </svg>
          }
        />
      </Card>
    );
  }

  return (
    <Card
      header={
        <h3 className="text-base font-semibold text-neutral-900">{title}</h3>
      }
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {renderChart(data, type) ?? <></>}
        </ResponsiveContainer>
      </div>
    </Card>
  );
};
