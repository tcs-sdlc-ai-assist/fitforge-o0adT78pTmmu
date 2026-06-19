export type ChartType = 'strength' | 'volume' | 'weight' | 'macros';

export type TimeRange = '1w' | '1m' | '3m' | '6m' | '1y';

export interface ChartDataPoint {
  date: string;
  value: number;
  label?: string;
}

export interface ChartData {
  type: ChartType;
  data: ChartDataPoint[];
  period: TimeRange;
}
