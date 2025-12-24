
export enum ClientStatus {
  LEAD = 'Lead',
  ORDERED = 'Ordered',
  COMPLETED = 'Completed',
  CANCELLED = 'Cancelled'
}

export interface Client {
  id: string;
  name: string;
  contact: string;
  service: string;
  price: number;
  status: ClientStatus;
  reasonNotOrdering?: string;
  followUpDate?: string;
  deadline?: string;
  createdAt: number;
}

export interface Task {
  id: string;
  text: string;
  completed: boolean;
  category: 'Group Marketing' | 'WhatsApp Marketing';
  deadline?: string; // ISO string or simple time string
  createdAt: number;
}

export enum NavigationTab {
  DASHBOARD = 'dashboard',
  CLIENTS = 'clients',
  TASKS = 'tasks',
  SETTINGS = 'settings'
}

export type AIProvider = 'gemini' | 'groq' | 'openai' | 'openrouter';

export interface AISettings {
  provider: AIProvider;
  apiKey: string;
}
