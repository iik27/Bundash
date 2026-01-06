"use client";

import { addScoreToLocalStorage, getLeaderboardFromLocalStorage } from "@/lib/local-storage";

// Fungsi-fungsi ini sekarang bertindak sebagai lapisan kompatibilitas tipis
// untuk menjaga agar komponen yang ada tidak rusak saat transisi.
// Idealnya, komponen akan langsung memanggil fungsi dari local-storage.ts.

export interface Score {
  id: string;
  userId: string;
  playerName?: string;
  score: number;
  createdAt: any;
}

export interface Feedback {
  id: string;
  userId: string;
  playerName?: string;
  flavor: string;
  createdAt: any;
}

export const addScoreToLeaderboard = async (userId: string, playerName: string, score: number) => {
  return addScoreToLocalStorage(userId, playerName, score);
};

export const getLeaderboard = (callback: (scores: Score[]) => void) => {
  // Adaptasi untuk meniru perilaku "real-time" dari listener
  const scores = getLeaderboardFromLocalStorage();
  callback(scores);
  
  // Karena localStorage tidak memiliki listener, kita hanya memanggil sekali.
  // Untuk fungsionalitas real-time di masa depan, ini akan digantikan oleh onSnapshot Firestore.
  const unsubscribe = () => {};
  return unsubscribe;
};

export const addFeedback = async (userId: string, playerName: string, flavor: string) => {
    // Fungsi ini saat ini tidak dipanggil, logika telah dipindahkan ke local-storage.ts
    // dan dipanggil dari dalam addScoreToLocalStorage.
};
