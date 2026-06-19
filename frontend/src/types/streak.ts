export interface Streak {
  user_id: string;
  current_streak: number;
  longest_streak: number;
  last_logged_date?: string;
  updated_at: string;
}
