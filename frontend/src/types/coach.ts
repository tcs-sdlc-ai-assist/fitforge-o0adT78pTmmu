export type LinkStatus = 'pending' | 'active' | 'revoked';

export interface CoachClientLink {
  id: string;
  coach_id: string;
  client_id: string;
  status: LinkStatus;
  created_at: string;
  updated_at: string;
}

export interface LinkRequest {
  client_email: string;
}

export interface LinkAcceptRequest {
  link_id: string;
}

export interface PlanAssignment {
  id: string;
  coach_id: string;
  client_id: string;
  plan_id: string;
  assigned_at: string;
}

export interface PlanAssignRequest {
  client_id: string;
  plan_id: string;
}

export interface AdherenceStats {
  client_id: string;
  total_assigned: number;
  total_completed: number;
  adherence_percentage: number;
}
