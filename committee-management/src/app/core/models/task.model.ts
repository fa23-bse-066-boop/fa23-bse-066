import { User } from './user.model';
import { Committee } from './committee.model';
import { Meeting } from './meeting.model';

export type TaskStatus   = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Task {
  id?: string; // Angular-friendly ID
  _id: string;
  committee: string | Committee;
  meeting?: string | Meeting;
  title: string;
  description: string;
  assignedTo: string | User;
  assignedBy: string | User;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  completedAt?: string;
  attachments?: string[];
  comments?: TaskComment[];
  notes?: string;
  createdAt: string;
}

export interface TaskComment {
  author: string;
  text: string;
  createdAt: string;
}
