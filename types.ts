export type ResidentStatus = 'active' | 'on_hold';

export interface Resident {
  id: string;
  name: string;
  phoneNumber: string;
  orderIndex: number; // To maintain strict order
  status?: ResidentStatus; // Optional for backward compatibility, defaults to 'active'
}

export interface Campaign {
  id: string;
  name: string;
  date: string;
  assignedResidentId: string | null;
  houseOfficerName: string;
  houseOfficerPhone: string;
  createdAt: number;
}

export interface AppData {
  residents: Resident[];
  campaigns: Campaign[];
  nextResidentIndex: number;
}

export enum Tab {
  CAMPAIGNS = 'CAMPAIGNS',
  RESIDENTS = 'RESIDENTS',
  STATS = 'STATS',
}