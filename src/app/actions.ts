
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { addScoreToLocalStorage, addFeedbackToLocalStorage } from "@/lib/local-storage";

// Skema disederhanakan untuk memastikan keandalan.
// Skor tidak lagi memiliki minimum untuk menangani skor negatif.
// Nama pemain bisa kosong.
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
    console.error("Validation failed:", parsed.error.flatten().fieldErrors);
    return { success: false, message: "Data yang dikirim tidak valid." };
  }

  const { score, userId, playerName, feedback } = parsed.data;
  
  try {
    // Selalu tambahkan/perbarui skor.
    addScoreToLocalStorage(userId, playerName, score);
    
    // Tambahkan umpan balik hanya jika ada.
    if (feedback) {
      addFeedbackToLocalStorage(userId, playerName, feedback);
    }
    
    // Revalidasi path untuk memastikan halaman admin dan papan peringkat menampilkan data baru.
    revalidatePath("/");
    revalidatePath("/leaderboard");
    revalidatePath("/admin");

    // Milestone untuk kode diskon.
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
