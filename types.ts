
export enum IssueCategory {
  WASTE = 'Waste Management',
  ROAD = 'Roads & Potholes',
  WATER = 'Water Leakage',
  ELECTRICITY = 'Streetlight/Power',
  POLLUTION = 'Pollution',
  OTHER = 'Other'
}

export enum IssueStatus {
  PENDING = 'Pending',
  IN_PROGRESS = 'In Progress',
  RESOLVED = 'Resolved',
  REJECTED = 'Rejected'
}

export enum IssuePriority {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High',
  CRITICAL = 'Critical'
}

export interface CivicIssue {
  id: string;
  title: string;
  description: string;
  category: IssueCategory;
  status: IssueStatus;
  priority: IssuePriority;
  location: {
    lat: number;
    lng: number;
    address?: string;
  };
  image?: string;
  reporterId: string;
  createdAt: number;
  updatedAt: number;
  votes: number;
  slaDays: number;
}

export interface User {
  id: string;
  name: string;
  role: 'citizen' | 'authority';
  points: number;
  reportsCount: number;
}

export interface AIAnalysisResult {
  isValid: boolean;
  suggestedCategory: IssueCategory;
  severity: IssuePriority;
  summary: string;
  isSpam: boolean;
}
