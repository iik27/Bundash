
"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";

// NOTE: This file is currently not used for local storage operations
// as they have been moved to the client-side to correctly interact
// with the browser's localStorage. If you migrate to a server database,
// you can repurpose this file.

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
    return { success: false, message: "Data yang dikirim tidak valid." };
  }
  
  // Revalidate paths to ensure admin and leaderboard pages can fetch new data
  // if they were server-rendered pages using this action.
  revalidatePath("/");
  revalidatePath("/leaderboard");
  revalidatePath("/admin");

  return { success: true, message: "Operasi server berhasil (placeholder)." };
}
