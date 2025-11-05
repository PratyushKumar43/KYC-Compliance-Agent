// src/ai/flows/flag-aml-risks.ts
'use server';

/**
 * @fileOverview This file defines a Genkit flow to flag potential AML risks based on transaction logs and KYC data.
 *
 * - flagAmlRisks - A function that analyzes transaction logs and KYC data to identify potential AML risks.
 * - FlagAmlRisksInput - The input type for the flagAmlRisks function.
 * - FlagAmlRisksOutput - The output type for the flagAmlRisks function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FlagAmlRisksInputSchema = z.object({
  kycData: z
    .string()
    .describe('KYC data of the customer, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'),
  transactionLogs: z
    .string()
    .describe('Transaction logs of the customer, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'),
});

export type FlagAmlRisksInput = z.infer<typeof FlagAmlRisksInputSchema>;

const FlagAmlRisksOutputSchema = z.object({
  riskScore: z.enum(['Low', 'Medium', 'High']).describe('The overall AML risk score.'),
  flags: z.array(
    z.string().describe('Specific AML risk flags identified during analysis.')
  ),
  reasoning: z.string().describe('A summary of the AI reasoning behind the risk assessment.'),
});

export type FlagAmlRisksOutput = z.infer<typeof FlagAmlRisksOutputSchema>;

export async function flagAmlRisks(input: FlagAmlRisksInput): Promise<FlagAmlRisksOutput> {
  return flagAmlRisksFlow(input);
}

const prompt = ai.definePrompt({
  name: 'flagAmlRisksPrompt',
  input: {schema: FlagAmlRisksInputSchema},
  output: {schema: FlagAmlRisksOutputSchema},
  prompt: `You are an AI compliance analyst specializing in Anti-Money Laundering (AML) risk assessment.
  Analyze the provided KYC data and transaction logs to identify potential AML risks.
  Provide an overall risk score (Low, Medium, High), specific risk flags, and a reasoning summary.

  KYC Data: {{media url=kycData}}
  Transaction Logs: {{media url=transactionLogs}}

  Based on the analysis, determine the riskScore, flags, and reasoning. The riskScore must be one of "Low", "Medium", or "High".
  The flags are strings describing the AML risks.
  The reasoning is a summary of why this risk score was assigned.
  `,
});

const flagAmlRisksFlow = ai.defineFlow(
  {
    name: 'flagAmlRisksFlow',
    inputSchema: FlagAmlRisksInputSchema,
    outputSchema: FlagAmlRisksOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
