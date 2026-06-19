export type ReminderType = 'workout' | 'meal';

export interface Reminder {
  id: string;
  user_id: string;
  scheduled_for: string;
  reminder_type: ReminderType;
  sent: boolean;
  created_at: string;
}

export interface ReminderCreate {
  scheduled_for: string;
  reminder_type: ReminderType;
}
