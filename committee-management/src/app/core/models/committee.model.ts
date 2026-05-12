import { User } from './user.model';

export type CommitteeStatus = 'active' | 'inactive' | 'dissolved';
export type CommitteeType   = 'standing' | 'ad-hoc' | 'special' | 'advisory';

export interface CommitteeMember {
  user: string | User;
  role: 'head' | 'member' | 'secretary';
  joinedAt: string;
}

export interface Committee {
  id?: string; // Angular-friendly ID
  _id?: string; // MongoDB-friendly ID
  name: string;
  description: string;
  type: CommitteeType;
  status: CommitteeStatus;
  head: string | User;
  members: CommitteeMember[];
  objectives?: string;
  startDate: string;
  endDate?: string;
  budget?: number;
  createdBy: string | User;
  createdAt: string;
  updatedAt: string;
}
