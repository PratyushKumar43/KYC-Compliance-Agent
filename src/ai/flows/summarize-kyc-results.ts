// SummarizeKycResults story
'use server';
/**
 * @fileOverview Summarizes the key findings and reasoning behind the KYC analysis.
 *
 * - summarizeKycResults - A function that handles the summarization process.
 * - SummarizeKycResultsInput - The input type for the summarizeKycResults function.
 * - SummarizeKycResultsOutput - The return type for the summarizeKycResults function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeKycResultsInputSchema = z.object({
  kycCompleteness: z.string().describe('The completeness of the KYC documents.'),
  amlRiskFlags: z.string().describe('The AML risk flags identified during analysis.'),
  reasoning: z.string().describe('The reasoning behind the KYC analysis.'),
});
export type SummarizeKycResultsInput = z.infer<typeof SummarizeKycResultsInputSchema>;

const SummarizeKycResultsOutputSchema = z.object({
  summary: z.string().describe('A summary of the key findings and reasoning behind the KYC analysis.'),
  riskScore: z.enum(['Low', 'Medium', 'High']).describe('The overall risk score based on the KYC analysis.'),
});
export type SummarizeKycResultsOutput = z.infer<typeof SummarizeKycResultsOutputSchema>;

export async function summarizeKycResults(input: SummarizeKycResultsInput): Promise<SummarizeKycResultsOutput> {
  return summarizeKycResultsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeKycResultsPrompt',
  input: {schema: SummarizeKycResultsInputSchema},
  output: {schema: SummarizeKycResultsOutputSchema},
  prompt: `You are a compliance officer summarizing KYC analysis results.

  Based on the following information, provide a concise summary of the key findings and reasoning, and assign an overall risk score (Low, Medium, or High).

  KYC Completeness: {{{kycCompleteness}}}
  AML Risk Flags: {{{amlRiskFlags}}}
  Reasoning: {{{reasoning}}}

  Format the output as a JSON object with 'summary' and 'riskScore' fields.
  The summary should be no more than 200 words.
  `,
});

const summarizeKycResultsFlow = ai.defineFlow(
  {
    name: 'summarizeKycResultsFlow',
    inputSchema: SummarizeKycResultsInputSchema,
    outputSchema: SummarizeKycResultsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

