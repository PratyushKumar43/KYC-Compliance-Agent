
import type { DetermineKycCompletenessOutput } from '@/ai/flows/determine-kyc-completeness';
import type { FlagAmlRisksOutput } from '@/ai/flows/flag-aml-risks';
import type { SummarizeKycResultsOutput } from '@/ai/flows/summarize-kyc-results';

export interface UploadedFile {
  id: string;
  name: string;
  type: string; // e.g., 'application/pdf', 'image/jpeg', 'text/csv'
  size: number;
  dataUri: string; // Base64 encoded data URI
  uploadProgress?: number; // 0-100
  status?: 'pending' | 'uploading' | 'uploaded' | 'error' | 'validated' | 'invalid';
  errorMessage?: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string; // ISO string
  actor: string; // e.g., 'System', 'Admin User', 'AI Analyzer'
  action: string; // e.g., 'KYC Documents Uploaded', 'AML Risk Assessed', 'Comment Added', 'Case Approved'
  details?: string; // Optional details or comment
}

export interface CustomerApplication {
  id: string;
  customerName: string;
  createdAt: string; // ISO string
  status: 'New' | 'Processing' | 'PendingReview' | 'Approved' | 'Escalated' | 'Rejected' | 'Error';
  kycDocuments: UploadedFile[];
  transactionLogs: UploadedFile[];
  kycCompletenessResult?: DetermineKycCompletenessOutput;
  amlRiskResult?: FlagAmlRisksOutput;
  complianceSummary?: SummarizeKycResultsOutput;
  auditTrail: AuditEntry[];
  lastUpdatedAt: string; // ISO string
  analysisError?: string;
}
