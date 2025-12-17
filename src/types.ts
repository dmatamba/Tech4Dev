export interface Mobilizer {
  id: string;
  firstName: string;
  lastName: string;
  province: string;
  healthZone: string; // Zone de santé
  healthArea: string; // Aire de santé
  village: string;
  phoneNumber: string;
  hasMobileAccount: boolean;
  createdAt: string;
  notes?: string;
  startDate?: string;
  gender: 'M' | 'F';
  status: 'ACTIF' | 'INACTIF' | 'SUSPENDU';
}

export type Hierarchy = {
  [province: string]: {
    [healthZone: string]: {
      [healthArea: string]: string[]; // Array of villages
    };
  };
};

export interface DashboardStats {
  total: number;
  activeAccounts: number;
  byProvince: { name: string; value: number }[];
  byZone: { name: string; value: number }[];
}

export enum AppView {
  DASHBOARD = 'DASHBOARD',
  LIST = 'LIST',
  ADD = 'ADD',
  AI_INSIGHTS = 'AI_INSIGHTS',
  SETTINGS = 'SETTINGS'
}