import { config } from 'dotenv';
config();

import '@/ai/flows/determine-kyc-completeness.ts';
import '@/ai/flows/summarize-kyc-results.ts';
import '@/ai/flows/flag-aml-risks.ts';