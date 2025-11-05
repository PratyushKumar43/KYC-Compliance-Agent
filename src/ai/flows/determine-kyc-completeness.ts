'use server';
/**
 * @fileOverview Flow to determine the completeness of KYC documents.
 *
 * - determineKycCompleteness - A function that assesses the completeness of KYC documents.
 * - DetermineKycCompletenessInput - The input type for the determineKycCompleteness function.
 * - DetermineKycCompletenessOutput - The return type for the determineKycCompleteness function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetermineKycCompletenessInputSchema = z.object({
  kycDocuments: z
    .array(z.string())
    .describe(
      'List of KYC documents, each as a data URI that must include a MIME type and use Base64 encoding. Expected format: data:<mimetype>;base64,<encoded_data>.'
    ),
});
export type DetermineKycCompletenessInput = z.infer<
  typeof DetermineKycCompletenessInputSchema
>;

const DetermineKycCompletenessOutputSchema = z.object({
  isComplete: z.boolean().describe('Whether the KYC documents are complete.'),
  missingInformation: z
    .array(z.string())
    .describe('List of missing information, if any.'),
  reasoning: z.string().describe('Reasoning for the completeness assessment.'),
});
export type DetermineKycCompletenessOutput = z.infer<
  typeof DetermineKycCompletenessOutputSchema
>;

export async function determineKycCompleteness(
  input: DetermineKycCompletenessInput
): Promise<DetermineKycCompletenessOutput> {
  return determineKycCompletenessFlow(input);
}

const prompt = ai.definePrompt({
  name: 'determineKycCompletenessPrompt',
  input: {schema: DetermineKycCompletenessInputSchema},
  output: {schema: DetermineKycCompletenessOutputSchema},
  prompt: `You are a compliance officer assessing the completeness of KYC documents.

  Given the following KYC documents, determine if they are complete. If not, list the missing information.

  KYC Documents:
  {{#each kycDocuments}}
  - {{media url=this}}
  {{/each}}

  Return the assessment in a structured format, including whether the KYC is complete, missing information, and reasoning.
  `,
});

const determineKycCompletenessFlow = ai.defineFlow(
  {
    name: 'determineKycCompletenessFlow',
    inputSchema: DetermineKycCompletenessInputSchema,
    outputSchema: DetermineKycCompletenessOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
