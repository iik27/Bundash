"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { enforceFeedbackSubmission } from "@/ai/flows/enforce-feedback-submission";
import { analyzeBunFeedback } from "@/ai/flows/analyze-bun-feedback";
import { addScoreToLeaderboard } from "@/lib/firebase/firestore";

const submitSchema = z.object({
  score: z.number().min(0),
  feedback: z.string().min(1),
  timeRemaining: z.number().min(0),
  userId: z.string().min(1),
});

export async function submitScoreAndFeedback(formData: {
  score: number;
  feedback: string;
  timeRemaining: number;
  userId: string;
}) {
  const parsed = submitSchema.safeParse(formData);

  if (!parsed.success) {
    return { success: false, message: "Data tidak valid." };
  }

  const { score, feedback, timeRemaining, userId } = parsed.data;

  const enforcementResult = await enforceFeedbackSubmission({
    feedbackSubmitted: true,
    timeRemaining: timeRemaining,
  });

  if (!enforcementResult.scoreSubmissionUnlocked) {
    return {
      success: false,
      message: "Pengiriman skor tidak terbuka. Apakah Anda mengirimkan umpan balik tepat waktu?",
    };
  }

  try {
    if (process.env.NEXT_PUBLIC_MOCK_AUTH !== 'true') {
      await addScoreToLeaderboard(userId, score);
    } else {
      console.log("Mode tiruan: Berpura-pura menambahkan skor untuk pengguna", userId, score);
    }

    // Run feedback analysis in the background
    analyzeBunFeedback({
      feedback: [feedback],
      timeoutReached: timeRemaining <= 0,
    }).catch(console.error);
    
    revalidatePath("/");

    // Milestone for discount code
    if (score > 1000) {
      const discountCode = `BUNMASTER-${userId.substring(0, 4)}-${score}`;
      return { success: true, message: `Skor terkirim! Anda mendapatkan diskon!`, discountCode };
    }

    return { success: true, message: "Skor berhasil dikirim!" };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Gagal mengirimkan skor." };
  }
}
