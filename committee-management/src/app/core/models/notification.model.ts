export type NotificationType = 'meeting_scheduled' | 'task_assigned' | 'task_due' | 'attendance_marked' | 'committee_joined' | 'general';

export interface Notification {
  _id: string;
  recipient: string;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  link?: string;
  createdAt: string;
}
