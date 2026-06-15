export interface TaskNote {
  id: string;
  author: string;
  content: string;
  createdAt: string;
}

export interface Activity {
  id: string;
  type: 'client' | 'project' | 'invoice' | 'task' | 'system';
  title: string;
  description: string;
  timestamp: string;
  user: {
    name: string;
    avatar: string;
  };
}

export interface Client {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'lead';
  avatar: string;
  industry: string;
  notes: TaskNote[];
  activities: Activity[];
  revenue: number;
}

export interface TeamMember {
  name: string;
  role: string;
  avatar: string;
}

export interface Milestone {
  id: string;
  title: string;
  status: 'pending' | 'completed';
  dueDate: string;
}

export interface Project {
  id: string;
  name: string;
  clientName: string;
  clientId: string;
  description: string;
  status: 'planning' | 'in_progress' | 'review' | 'completed';
  progress: number;
  team: TeamMember[];
  budget: number;
  dueDate: string;
  milestones: Milestone[];
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface Invoice {
  id: string;
  number: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  issueDate: string;
  dueDate: string;
  items: InvoiceItem[];
  status: 'paid' | 'pending' | 'overdue' | 'draft';
  total: number;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  assignee: {
    name: string;
    avatar: string;
  };
}

export interface CRMFile {
  id: string;
  name: string;
  size: string;
  type: string;
  category: 'document' | 'image' | 'sheet' | 'contract';
  sharedWith: string;
  uploadedAt: string;
  downloadUrl?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  time?: string;
  type: 'meeting' | 'deadline' | 'milestone' | 'reminders';
  clientName?: string;
}
