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
    return { success: false, message: "Invalid data." };
  }

  const { score, feedback, timeRemaining, userId } = parsed.data;

  const enforcementResult = await enforceFeedbackSubmission({
    feedbackSubmitted: true,
    timeRemaining: timeRemaining,
  });

  if (!enforcementResult.scoreSubmissionUnlocked) {
    return {
      success: false,
      message: "Score submission not unlocked. Did you submit feedback in time?",
    };
  }

  try {
    if (process.env.NEXT_PUBLIC_MOCK_AUTH !== 'true') {
      await addScoreToLeaderboard(userId, score);
    } else {
      console.log("Mock mode: Pretending to add score for user", userId, score);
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
      return { success: true, message: `Score submitted! You earned a discount!`, discountCode };
    }

    return { success: true, message: "Score submitted successfully!" };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Failed to submit score." };
  }
}
