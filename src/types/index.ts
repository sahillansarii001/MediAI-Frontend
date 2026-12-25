export type UserRole = 'patient' | 'doctor' | 'admin' | 'super_admin';

export interface DailyBreakConfig {
  enabled?: boolean;
  startTime?: string;
  endTime?: string;
}

export interface AuthUser {
  _id?: string;
  id?: string;
  name?: string;
  fullName?: string;
  email?: string;
  role?: UserRole;
  phone?: string;
  avatar?: string;
  specialization?: string;
  hospitalName?: string;
  status?: string;
  onlineStatus?: string;
  breakExpiresAt?: string;
  dailyBreak?: DailyBreakConfig;
  isVerified?: boolean;
  verificationStatus?: string;
  [key: string]: unknown;
}

export interface SpecialistCard {
  id: string;
  name: string;
  specialty: 'Cardiology' | 'Internal Medicine' | 'Pediatrics';
  availability: string;
  summary: string;
  image: string;
}

export interface ConsultationReportDraft {
  patientName: string;
  chiefComplaint: string;
  observations: string;
  followUpPlan: string;
  status: 'draft' | 'reviewed' | 'approved';
}
