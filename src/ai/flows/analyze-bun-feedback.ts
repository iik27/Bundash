'use server';

/**
 * @fileOverview This flow analyzes user feedback on bun variations using an LLM.
 *
 * - analyzeBunFeedback - Analyzes the user feedback on bun variations.
 * - AnalyzeBunFeedbackInput - The input type for the analyzeBunFeedback function.
 * - AnalyzeBunFeedbackOutput - The return type for the analyzeBunFeedback function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeBunFeedbackInputSchema = z.object({
  feedback: z
    .array(z.string())
    .describe('An array of strings containing user feedback on bun variations.'),
  timeoutReached: z
    .boolean()
    .describe(
      'A boolean indicating whether the feedback timeout was reached before the user submitted feedback.'
    ),
});
export type AnalyzeBunFeedbackInput = z.infer<typeof AnalyzeBunFeedbackInputSchema>;

const AnalyzeBunFeedbackOutputSchema = z.object({
  summary: z
    .string()
    .describe(
      'A summary of the user feedback, highlighting the most popular bun variations and any common themes or concerns.'
    ),
  actionableInsights: z
    .array(z.string())
    .describe(
      'A list of actionable insights based on the feedback, such as suggestions for improving bun variations or marketing strategies.'
    ),
  shouldApplyFeedback: z
    .boolean()
    .describe(
      'A boolean indicating whether we should apply this feedback in totality, if false, we should disregard this feedback.'
    ),
});
export type AnalyzeBunFeedbackOutput = z.infer<typeof AnalyzeBunFeedbackOutputSchema>;

export async function analyzeBunFeedback(input: AnalyzeBunFeedbackInput): Promise<AnalyzeBunFeedbackOutput> {
  return analyzeBunFeedbackFlow(input);
}

const analyzeBunFeedbackPrompt = ai.definePrompt({
  name: 'analyzeBunFeedbackPrompt',
  input: {schema: AnalyzeBunFeedbackInputSchema},
  output: {schema: AnalyzeBunFeedbackOutputSchema},
  prompt: `Anda adalah seorang analis riset pasar yang berspesialisasi dalam menganalisis umpan balik pelanggan untuk sebuah toko roti.

  Anda akan menerima serangkaian umpan balik pengguna tentang berbagai variasi roti. Tujuan Anda adalah memberikan ringkasan umpan balik, menyoroti variasi roti paling populer, dan mengidentifikasi tema atau masalah umum apa pun.

  Berdasarkan umpan balik tersebut, Anda juga akan memberikan daftar wawasan yang dapat ditindaklanjuti, seperti saran untuk meningkatkan variasi roti atau strategi pemasaran.
  Jika batas waktu tercapai sebelum pengguna dapat mengirimkan umpan balik, atur shouldApplyFeedback ke false, jika tidak, seharusnya true.

  Umpan Balik Pengguna: {{{feedback}}}
  Batas Waktu Tercapai: {{{timeoutReached}}}
  `,
});

const analyzeBunFeedbackFlow = ai.defineFlow(
  {
    name: 'analyzeBunFeedbackFlow',
    inputSchema: AnalyzeBunFeedbackInputSchema,
    outputSchema: AnalyzeBunFeedbackOutputSchema,
  },
  async input => {
    const {output} = await analyzeBunFeedbackPrompt(input);
    return output!;
  }
);
