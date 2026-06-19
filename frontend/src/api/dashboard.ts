import type { ChartData, ChartType, TimeRange } from '../types';
import apiClient from './client';

export async function getChartData(params: {
  chart_type: ChartType;
  period: TimeRange;
}): Promise<ChartData> {
  const response = await apiClient.get<ChartData>('/api/v1/progress/charts', {
    params,
  });
  return response.data;
}
