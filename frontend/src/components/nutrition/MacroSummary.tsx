import React from 'react';
import clsx from 'clsx';
import type { MacroInfo, MacroTargets } from '../../types';

export interface MacroSummaryProps {
  totals: MacroInfo;
  targets?: MacroTargets;
}

interface MacroBarConfig {
  label: string;
  key: keyof MacroInfo;
  unit: string;
  color: {
    under: string;
    near: string;
    over: string;
    bg: string;
  };
}

const macroConfigs: MacroBarConfig[] = [
  {
    label: 'Calories',
    key: 'calories',
    unit: 'kcal',
    color: {
      under: 'bg-success',
      near: 'bg-warning',
      over: 'bg-error',
      bg: 'bg-gray-200',
    },
  },
  {
    label: 'Protein',
    key: 'protein',
    unit: 'g',
    color: {
      under: 'bg-primary-500',
      near: 'bg-warning',
      over: 'bg-error',
      bg: 'bg-gray-200',
    },
  },
  {
    label: 'Carbs',
    key: 'carbs',
    unit: 'g',
    color: {
      under: 'bg-secondary-500',
      near: 'bg-warning',
      over: 'bg-error',
      bg: 'bg-gray-200',
    },
  },
  {
    label: 'Fat',
    key: 'fat',
    unit: 'g',
    color: {
      under: 'bg-yellow-500',
      near: 'bg-warning',
      over: 'bg-error',
      bg: 'bg-gray-200',
    },
  },
];

function getBarColor(current: number, target: number | undefined, config: MacroBarConfig): string {
  if (target === undefined || target <= 0) return config.color.under;
  const ratio = current / target;
  if (ratio > 1) return config.color.over;
  if (ratio >= 0.85) return config.color.near;
  return config.color.under;
}

function getPercentage(current: number, target: number | undefined): number {
  if (target === undefined || target <= 0) return 0;
  return Math.min((current / target) * 100, 100);
}

export const MacroSummary: React.FC<MacroSummaryProps> = ({ totals, targets }) => {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {macroConfigs.map((config) => {
        const current = totals[config.key];
        const target = targets?.[config.key];
        const percentage = getPercentage(current, target);
        const barColor = getBarColor(current, target, config);

        return (
          <div
            key={config.key}
            className="rounded-lg bg-white p-4 shadow-card"
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">
                {config.label}
              </span>
              <span className="text-sm text-gray-500">
                {Math.round(current)}
                {target !== undefined && target > 0
                  ? ` / ${Math.round(target)} ${config.unit}`
                  : ` ${config.unit}`}
              </span>
            </div>
            {target !== undefined && target > 0 ? (
              <div
                className={clsx('h-2.5 w-full rounded-full', config.color.bg)}
                role="progressbar"
                aria-valuenow={Math.round(current)}
                aria-valuemin={0}
                aria-valuemax={Math.round(target)}
                aria-label={`${config.label}: ${Math.round(current)} of ${Math.round(target)} ${config.unit}`}
              >
                <div
                  className={clsx('h-2.5 rounded-full transition-all duration-300', barColor)}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            ) : (
              <div className={clsx('h-2.5 w-full rounded-full', config.color.bg)}>
                <div
                  className={clsx('h-2.5 rounded-full', config.color.under)}
                  style={{ width: current > 0 ? '100%' : '0%' }}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
