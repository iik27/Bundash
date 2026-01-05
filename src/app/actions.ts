"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { addScoreToLeaderboard } from "@/lib/firebase/firestore";

const submitSchema = z.object({
  score: z.number().min(0),
  feedback: z.string().min(1),
  timeRemaining: z.number().min(0),
  userId: z.string().min(1),
  playerName: z.string().min(1, "Nama pemain tidak boleh kosong"),
});

export async function submitScoreAndFeedback(formData: {
  score: number;
  feedback: string;
  timeRemaining: number;
  userId: string;
  playerName: string;
}) {
  const parsed = submitSchema.safeParse(formData);

  if (!parsed.success) {
    return { success: false, message: "Data tidak valid." };
  }

  const { score, feedback, timeRemaining, userId, playerName } = parsed.data;

  // Skor hanya bisa dikirim jika pemain memberikan umpan balik.
  const scoreSubmissionUnlocked = feedback.length > 0 && feedback !== "Tidak ada pilihan";

  if (!scoreSubmissionUnlocked) {
    return {
      success: false,
      message: "Pengiriman skor tidak terbuka. Apakah Anda sudah memilih rasa favorit?",
    };
  }

  try {
    await addScoreToLeaderboard(userId, playerName, score);
    
    revalidatePath("/");
    revalidatePath("/leaderboard");


    // Milestone for discount code
    if (score > 1000) {
      const discountCode = `BUNMASTER-${userId.substring(0, 4)}-${score}`;
      return { success: true, message: `Skor terkirim!`, discountCode };
    }

    return { success: true, message: "Skor berhasil dikirim!" };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Gagal mengirimkan skor." };
  }
}
