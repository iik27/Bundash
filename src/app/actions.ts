
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { upsertScore, addFeedbackToLocalStorage } from "@/lib/local-storage";

// Schema is now very loose to ensure reliability.
// Score has no minimum. Player name can be empty.
const submitSchema = z.object({
  score: z.number(),
  userId: z.string().min(1),
  playerName: z.string(), 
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
    // This should rarely happen now with the loose schema.
    console.error("Validation failed:", parsed.error.flatten().fieldErrors);
    return { success: false, message: "Data yang dikirim tidak valid." };
  }

  const { score, userId, playerName, feedback } = parsed.data;
  
  try {
    // Always add/update the score.
    upsertScore(userId, playerName, score);
    
    // Add feedback only if it was provided.
    if (feedback) {
      addFeedbackToLocalStorage(userId, playerName, feedback);
    }
    
    // Revalidate paths to ensure admin and leaderboard pages show new data.
    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/admin");

    // Milestone for discount code.
    if (score > 1000) {
      const discountCode = `BUNMASTER-${userId.substring(0, 4)}-${score}`;
      return { success: true, message: `Skor terkirim!`, discountCode };
    }

    return { success: true, message: "Skor berhasil dikirim!" };
  } catch (error) {
    console.error("Error submitting data to localStorage:", error);
    return { success: false, message: "Gagal menyimpan data ke local storage." };
  }
}
