'use server';

/**
 * @fileOverview This file contains the Genkit flow for enforcing feedback submission
 * from the user before score submission is unlocked.
 *
 * - enforceFeedbackSubmission - A function that determines if the user successfully submitted feedback.
 * - EnforceFeedbackSubmissionInput - The input type for the enforceFeedbackSubmission function.
 * - EnforceFeedbackSubmissionOutput - The return type for the enforceFeedbackSubmission function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EnforceFeedbackSubmissionInputSchema = z.object({
  feedbackSubmitted: z
    .boolean()
    .describe('Whether the player submitted feedback on the bun variation.'),
  timeRemaining: z
    .number()
    .describe(
      'The time remaining (in seconds) for the player to submit feedback.'
    ),
});
export type EnforceFeedbackSubmissionInput = z.infer<
  typeof EnforceFeedbackSubmissionInputSchema
>;

const EnforceFeedbackSubmissionOutputSchema = z.object({
  scoreSubmissionUnlocked: z
    .boolean()
    .describe(
      'Whether the score submission is unlocked based on feedback submission and time.'
    ),
});
export type EnforceFeedbackSubmissionOutput = z.infer<
  typeof EnforceFeedbackSubmissionOutputSchema
>;

export async function enforceFeedbackSubmission(
  input: EnforceFeedbackSubmissionInput
): Promise<EnforceFeedbackSubmissionOutput> {
  return enforceFeedbackSubmissionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'enforceFeedbackSubmissionPrompt',
  input: {schema: EnforceFeedbackSubmissionInputSchema},
  output: {schema: EnforceFeedbackSubmissionOutputSchema},
  prompt: `Anda adalah AI yang menentukan apakah seorang pemain harus membuka kunci pengiriman skornya dalam sebuah game.

Seorang pemain harus mengirimkan umpan balik pada variasi roti dalam waktu yang ditentukan agar pengiriman skornya tidak terkunci.

Pertimbangkan informasi berikut:
- Umpan Balik Dikirim: {{feedbackSubmitted}}
- Sisa Waktu: {{timeRemaining}}

Tentukan apakah pengiriman skor harus dibuka. Buka kunci hanya jika umpan balik telah dikirimkan dan masih ada sisa waktu.
Kembalikan objek JSON dengan nilai boolean untuk scoreSubmissionUnlocked.
`,
});

const enforceFeedbackSubmissionFlow = ai.defineFlow(
  {
    name: 'enforceFeedbackSubmissionFlow',
    inputSchema: EnforceFeedbackSubmissionInputSchema,
    outputSchema: EnforceFeedbackSubmissionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
