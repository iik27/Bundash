
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { addScoreToLocalStorage, addFeedbackToLocalStorage } from "@/lib/local-storage";

// Skema disederhanakan dan dibuat lebih longgar untuk mengakomodasi alur yang lebih andal.
const submitSchema = z.object({
  score: z.number().min(0),
  userId: z.string().min(1),
  playerName: z.string(), // Mengizinkan string kosong
  feedback: z.string().optional(), // Umpan balik sekarang opsional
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
    
    // Tambahkan umpan balik hanya jika ada (pemain memilih rasa roti).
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
