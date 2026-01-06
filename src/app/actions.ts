
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { addScoreToLocalStorage, addFeedbackToLocalStorage } from "@/lib/local-storage";

const submitSchema = z.object({
  score: z.number().min(0),
  userId: z.string().min(1),
  playerName: z.string().min(1, "Nama pemain tidak boleh kosong"),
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
    return { success: false, message: "Data tidak valid." };
  }

  const { score, userId, playerName, feedback } = parsed.data;
  
  try {
    // Both functions now interact with localStorage
    addScoreToLocalStorage(userId, playerName, score);
    
    if (feedback) {
      addFeedbackToLocalStorage(userId, playerName, feedback);
    }
    
    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/admin");

    // Milestone for discount code
    if (score > 1000) {
      const discountCode = `BUNMASTER-${userId.substring(0, 4)}-${score}`;
      return { success: true, message: `Skor terkirim!`, discountCode };
    }

    return { success: true, message: "Skor berhasil dikirim!" };
  } catch (error) {
    console.error("Error submitting score:", error);
    return { success: false, message: "Gagal mengirimkan skor." };
  }
}
