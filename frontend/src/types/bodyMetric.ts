export interface BodyMetric {
  id: string;
  user_id: string;
  date: string;
  weight?: number;
  measurements: Record<string, number>;
  created_at: string;
}

export interface BodyMetricCreate {
  date: string;
  weight?: number;
  measurements?: Record<string, number>;
}
