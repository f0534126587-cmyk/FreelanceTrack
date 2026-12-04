export interface User {
  id: number;
  name: string;
  email: string;
  defaultHourlyRate: number;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface Client {
  id: number;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  createdAt: string;
  projectCount: number;
}

export type ProjectStatus = 'Active' | 'Completed' | 'OnHold';

export interface Project {
  id: number;
  clientId: number;
  clientName: string;
  title: string;
  description?: string;
  status: ProjectStatus;
  hourlyRate: number;
  totalHours: number;
  totalEarned: number;
  createdAt: string;
}

export interface TimeEntry {
  id: number;
  projectId: number;
  projectTitle: string;
  description: string;
  hours: number;
  date: string;
  earned: number;
  createdAt: string;
}

export type InvoiceStatus = 'Draft' | 'Sent' | 'Paid' | 'Overdue';

export interface Invoice {
  id: number;
  projectId: number;
  projectTitle: string;
  clientName: string;
  invoiceNumber: string;
  amount: number;
  status: InvoiceStatus;
  issuedDate: string;
  dueDate: string;
  paidDate?: string;
  notes?: string;
  createdAt: string;
}

export interface Dashboard {
  totalEarnedThisMonth: number;
  totalEarnedAllTime: number;
  activeProjects: number;
  pendingInvoices: number;
  pendingAmount: number;
  monthlyEarnings: { month: string; amount: number }[];
}
