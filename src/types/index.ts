export const USER_ROLES = {
  SUPER_ADMIN: "SUPER_ADMIN",
  OWNER: "OWNER",
  STAFF: "STAFF",
  CLIENT: "CLIENT",
} as const;

export const PLANS = {
  FREE: "FREE",
  PRO: "PRO",
  ENTERPRISE: "ENTERPRISE",
} as const;

export const PROJECT_STATUS = {
  PLANNING: "PLANNING",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  PAUSED: "PAUSED",
} as const;

export const STAGE_STATUS = {
  NOT_STARTED: "NOT_STARTED",
  IN_PROGRESS: "IN_PROGRESS",
  COMPLETED: "COMPLETED",
  DELAYED: "DELAYED",
} as const;

export const DOCUMENT_TYPES = {
  BLUEPRINT: "BLUEPRINT",
  CONTRACT: "CONTRACT",
  BUDGET: "BUDGET",
  REPORT: "REPORT",
  OTHER: "OTHER",
} as const;

export interface TokenPayload {
  userId: string;
  tenantId?: string | null;
  email: string;
  role: string;
  name: string;
  tokenVersion?: number;
}

export interface ProgressCalculationResult {
  totalWeight: number;
  completedWeight: number;
  percentage: number;
  totalStages: number;
  completedStages: number;
  inProgressStages: number;
  delayedStages: number;
}
