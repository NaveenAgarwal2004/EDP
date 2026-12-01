export type DemandStatus = 'open' | 'fulfilled' | 'expired';

export interface DemandRequester {
  id?: string;
  _id?: string;
  name: string;
  campus: string;
  phone?: string;
}

export interface DemandPost {
  id: string;
  _id?: string;
  requester: DemandRequester;
  campus: string;
  bookTitle: string;
  courseCode?: string;
  semester?: string;
  maxBudget?: number | null;
  status: DemandStatus;
  isDeleted: boolean;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDemandPayload {
  bookTitle: string;
  courseCode?: string;
  semester?: string;
  maxBudget?: number | null;
}
