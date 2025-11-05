
'use server';

import type { CustomerApplication, UploadedFile, AuditEntry } from '@/lib/complyai-types';
import { determineKycCompleteness } from '@/ai/flows/determine-kyc-completeness';
import type { DetermineKycCompletenessOutput } from '@/ai/flows/determine-kyc-completeness';
import { flagAmlRisks } from '@/ai/flows/flag-aml-risks';
import type { FlagAmlRisksOutput } from '@/ai/flows/flag-aml-risks';
import { summarizeKycResults } from '@/ai/flows/summarize-kyc-results';
import type { SummarizeKycResultsOutput } from '@/ai/flows/summarize-kyc-results';
import { v4 as uuidv4 } from 'uuid'; // For generating unique IDs

// In a real app, this would be a database. For now, it's in-memory.
// This state will reset on server restart.
let applicationsStore: CustomerApplication[] = [];

function createAuditEntry(action: string, actor: string = 'System', details?: string): AuditEntry {
  return {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    actor,
    action,
    details,
  };
}

export async function handleNewApplication(
  customerName: string,
  kycFiles: UploadedFile[],
  transactionLogFiles: UploadedFile[]
): Promise<CustomerApplication> {
  const applicationId = uuidv4();
  const now = new Date().toISOString();

  let application: CustomerApplication = {
    id: applicationId,
    customerName,
    createdAt: now,
    status: 'Processing',
    kycDocuments: kycFiles,
    transactionLogs: transactionLogFiles,
    auditTrail: [createAuditEntry('Application Created', 'User', `Customer: ${customerName}`)],
    lastUpdatedAt: now,
  };
  
  applicationsStore.push(application); // Add to store early for potential partial updates

  try {
    application.auditTrail.push(createAuditEntry('KYC Completeness Analysis Started', 'AI Analyzer'));
    const kycDataUris = kycFiles.map(file => file.dataUri);
    const kycCompletenessResult = await determineKycCompleteness({ kycDocuments: kycDataUris });
    application.kycCompletenessResult = kycCompletenessResult;
    application.auditTrail.push(createAuditEntry('KYC Completeness Analysis Finished', 'AI Analyzer', `Complete: ${kycCompletenessResult.isComplete}, Reasoning: ${kycCompletenessResult.reasoning.substring(0,100)}...`));
    application.lastUpdatedAt = new Date().toISOString();

    application.auditTrail.push(createAuditEntry('AML Risk Analysis Started', 'AI Analyzer'));
    // The flagAmlRisks flow expects a single data URI for kycData and transactionLogs.
    // We'll use the first KYC document and first transaction log. This is a simplification.
    const representativeKycDocUri = kycFiles.length > 0 ? kycFiles[0].dataUri : undefined;
    const representativeTxLogUri = transactionLogFiles.length > 0 ? transactionLogFiles[0].dataUri : undefined;

    if (!representativeKycDocUri || !representativeTxLogUri) {
      throw new Error('At least one KYC document and one transaction log are required for AML risk analysis.');
    }
    
    const amlRiskResult = await flagAmlRisks({ 
      kycData: representativeKycDocUri, 
      transactionLogs: representativeTxLogUri 
    });
    application.amlRiskResult = amlRiskResult;
    application.auditTrail.push(createAuditEntry('AML Risk Analysis Finished', 'AI Analyzer', `Risk: ${amlRiskResult.riskScore}, Flags: ${amlRiskResult.flags.join(', ')}`));
    application.lastUpdatedAt = new Date().toISOString();

    application.auditTrail.push(createAuditEntry('Compliance Summary Generation Started', 'AI Analyzer'));
    const summaryInput = {
      kycCompleteness: JSON.stringify(application.kycCompletenessResult),
      amlRiskFlags: JSON.stringify(application.amlRiskResult),
      reasoning: `KYC Reasoning: ${application.kycCompletenessResult?.reasoning}. AML Reasoning: ${application.amlRiskResult?.reasoning}.`
    };
    const complianceSummary = await summarizeKycResults(summaryInput);
    application.complianceSummary = complianceSummary;
    application.auditTrail.push(createAuditEntry('Compliance Summary Generation Finished', 'AI Analyzer', `Overall Risk: ${complianceSummary.riskScore}`));
    application.lastUpdatedAt = new Date().toISOString();

    application.status = 'PendingReview';
    application.auditTrail.push(createAuditEntry('Application Ready for Review', 'System'));
    
  } catch (error: any) {
    console.error("Error during AI analysis:", error);
    application.status = 'Error';
    application.analysisError = error.message || 'An unknown error occurred during analysis.';
    application.auditTrail.push(createAuditEntry('Analysis Error', 'System', application.analysisError));
  }
  
  application.lastUpdatedAt = new Date().toISOString();
  // Update in store
  const appIndex = applicationsStore.findIndex(app => app.id === applicationId);
  if (appIndex > -1) {
    applicationsStore[appIndex] = application;
  }

  return application;
}

export async function getApplications(): Promise<CustomerApplication[]> {
  // Simulate fetching from a database
  return [...applicationsStore].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getApplicationById(id: string): Promise<CustomerApplication | undefined> {
  return applicationsStore.find(app => app.id === id);
}

export async function addAuditCommentToAction(applicationId: string, comment: string, actor: string = "Admin"): Promise<CustomerApplication | undefined> {
  const appIndex = applicationsStore.findIndex(app => app.id === applicationId);
  if (appIndex > -1) {
    const application = applicationsStore[appIndex];
    application.auditTrail.push(createAuditEntry('Comment Added', actor, comment));
    application.lastUpdatedAt = new Date().toISOString();
    applicationsStore[appIndex] = application;
    return application;
  }
  return undefined;
}

export async function updateApplicationStatusAction(applicationId: string, newStatus: CustomerApplication['status'], actor: string = "Admin"): Promise<CustomerApplication | undefined> {
  const appIndex = applicationsStore.findIndex(app => app.id === applicationId);
  if (appIndex > -1) {
    const application = applicationsStore[appIndex];
    application.status = newStatus;
    application.auditTrail.push(createAuditEntry(`Status Updated to ${newStatus}`, actor));
    application.lastUpdatedAt = new Date().toISOString();
    applicationsStore[appIndex] = application;
    return application;
  }
  return undefined;
}

// Ensure uuid is available. If not running in Node.js env where 'crypto' is available, 
// this might need a polyfill or alternative for client-side generation if used there.
// For server actions, `uuid` package should work. Install it: npm install uuid @types/uuid
