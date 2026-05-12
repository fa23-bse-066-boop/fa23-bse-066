import { User } from './user.model';
import { Committee } from './committee.model';

export type MeetingStatus = 'scheduled' | 'ongoing' | 'completed' | 'cancelled';

export interface AttendanceRecord {
  member: string | User;
  status: 'present' | 'absent' | 'excused' | 'late';
  note?: string;
}

export interface Meeting {
  id?: string; // Angular-friendly ID
  _id: string;
  committee: string | Committee;
  title: string;
  agenda: string;
  date: string;
  startTime: string;
  endTime?: string;
  venue: string;
  status: MeetingStatus;
  attendance: AttendanceRecord[];
  minutes?: string;
  notes?: string;
  documents?: string[];
  createdBy: string | User;
  createdAt: string;
}
