export interface Exercise {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string;
  owner_id?: string;
  created_at: string;
}

export interface ExerciseCreate {
  name: string;
  muscle_group: string;
  equipment: string;
}
