
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { addScoreToLocalStorage, addFeedbackToLocalStorage } from "@/lib/local-storage";

// The Zod schema is now more lenient for playerName, allowing it to be an empty string
// if the user hasn't set one yet.
const submitSchema = z.object({
  score: z.number().min(0),
  userId: z.string().min(1),
  playerName: z.string(), // Allows empty string
  feedback: z.string().optional(),
});

export async function submitScoreAndFeedback(formData: {
  score: number;
  userId: string;
  playerName: string;
  feedback?: string;
}) {
  const parsed = submitSchema.safeParse(formData);

  if (!parsed.success) {
    // This console.error is helpful for debugging if validation fails.
    console.error("Validation failed:", parsed.error.flatten().fieldErrors);
    return { success: false, message: "Data yang dikirim tidak valid." };
  }

  const { score, userId, playerName, feedback } = parsed.data;
  
  try {
    // Always add the score, regardless of feedback.
    addScoreToLocalStorage(userId, playerName, score);
    
    // Add feedback only if it exists (i.e., a bun was selected).
    if (feedback) {
      addFeedbackToLocalStorage(userId, playerName, feedback);
    }
    
    // Revalidate paths to ensure admin and leaderboard pages show new data.
    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/admin");

    // Milestone for a discount code.
    if (score > 1000) {
      const discountCode = `BUNMASTER-${userId.substring(0, 4)}-${score}`;
      return { success: true, message: `Skor terkirim!`, discountCode };
    }

    return { success: true, message: "Skor berhasil dikirim!" };
  } catch (error) {
    console.error("Error submitting score:", error);
    return { success: false, message: "Gagal menyimpan data ke local storage." };
  }
}
