export type Role = 'CITIZEN' | 'ADMIN' | 'STAFF';

export type ComplaintStatus =
  | 'Submitted'
  | 'Under Review'
  | 'Assigned'
  | 'In Progress'
  | 'Resolved'
  | 'Rejected';

export const COMPLAINT_CATEGORIES = [
  'Damaged Roads',
  'Water Leakage',
  'Blocked Drainage',
  'Garbage Dumping',
  'Streetlight Problems',
  'Drinking Water Problems',
  'Public Sanitation',
  'Other Issues',
] as const;

export const COMPLAINT_STATUSES: ComplaintStatus[] = [
  'Submitted',
  'Under Review',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
];

export interface UserProfile {
  userId: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  role: Role;
  profileId: number | null;
  villageName: string | null;
  address: string | null;
  wardNumber: string | null;
  employeeCode: string | null;
  department: string | null;
  designation: string | null;
  panchayatName: string | null;
}

export interface AuthResponse {
  token: string;
  tokenType: string;
  expiresInMs: number;
  user: UserProfile;
}

export interface ComplaintImage {
  id: number;
  imageType: 'BEFORE' | 'AFTER';
  fileName: string;
  originalName: string;
  contentType: string;
  fileSize: number;
  imageUrl: string;
  uploadedByName: string;
  uploadedAt: string;
}

export interface ComplaintHistoryItem {
  id: number;
  status: ComplaintStatus;
  remarks: string | null;
  changedByName: string;
  changedByRole: Role;
  changedAt: string;
}

export interface AssignmentInfo {
  id: number;
  staffId: number;
  staffName: string;
  employeeCode: string;
  department: string;
  designation: string;
  staffMobile: string;
  assignedByName: string;
  assignedAt: string;
  workRemarks: string | null;
  startedAt: string | null;
  completedAt: string | null;
  active: boolean;
}

export interface CitizenSummary {
  citizenId: number;
  fullName: string;
  mobileNumber: string;
  email: string;
  villageName: string;
  address: string;
}

export interface Complaint {
  id: number;
  complaintCode: string;
  title: string;
  category: string;
  description: string;
  villageName: string;
  locationAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  status: ComplaintStatus;
  adminRemarks: string | null;
  resolutionSummary: string | null;
  reportedAt: string;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  citizen: CitizenSummary;
  activeAssignment: AssignmentInfo | null;
  beforeImages: ComplaintImage[];
  afterImages: ComplaintImage[];
  history: ComplaintHistoryItem[];
}

export interface PublicTrackResult {
  complaintCode: string;
  title: string;
  category: string;
  description: string;
  villageName: string;
  locationAddress: string | null;
  latitude: number | null;
  longitude: number | null;
  status: ComplaintStatus;
  adminRemarks: string | null;
  resolutionSummary: string | null;
  reportedAt: string;
  resolvedAt: string | null;
  citizenName: string;
  assignedStaffName: string | null;
  assignedStaffDepartment: string | null;
  assignedStaffDesignation: string | null;
  workRemarks: string | null;
  beforeImages: ComplaintImage[];
  afterImages: ComplaintImage[];
  history: ComplaintHistoryItem[];
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  last: boolean;
}

export interface CitizenStats {
  totalComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  rejectedComplaints: number;
}

export interface StaffStats {
  assignedTasks: number;
  pendingTasks: number;
  workInProgress: number;
  completedTasks: number;
}

export interface AdminAnalytics {
  totalComplaints: number;
  pendingComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  rejectedComplaints: number;
  byCategory: { category: string; count: number }[];
  monthlyStats: { month: string; total: number; resolved: number; pending: number }[];
  pendingVsResolved: { label: string; value: number }[];
  staffPerformance: {
    staffId: number;
    staffName: string;
    department: string;
    assigned: number;
    inProgress: number;
    completed: number;
  }[];
  villages: string[];
}

export interface StaffMember {
  id: number;
  userId: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  employeeCode: string;
  department: string;
  designation: string;
  assignedVillage: string | null;
  available: boolean;
  active: boolean;
  totalAssigned: number;
  activeTasks: number;
  completedTasks: number;
  createdAt: string;
}

export interface NotificationItem {
  id: number;
  complaintId: number | null;
  complaintCode: string | null;
  title: string;
  message: string;
  type: string;
  isRead: boolean;
  createdAt: string;
}
