import type { Reminder, ReminderCreate } from '../types';
import apiClient from './client';

export async function createReminder(data: ReminderCreate): Promise<Reminder> {
  const response = await apiClient.post<Reminder>('/api/v1/reminders', data);
  return response.data;
}

export async function getReminders(): Promise<Reminder[]> {
  const response = await apiClient.get<Reminder[]>('/api/v1/reminders');
  return response.data;
}
