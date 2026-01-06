
"use client";

// This file centralizes all interactions with the browser's localStorage.
// It acts as a mock database for rapid prototyping.

export interface Score {
  id: string;
  userId: string;
  playerName?: string;
  score: number;
  createdAt: string; // ISO string format
}

export interface Feedback {
  id: string;
  userId: string;
  playerName?: string;
  flavor: string;
  createdAt: string; // ISO string format
}

const isBrowser = typeof window !== 'undefined';
const LEADERBOARD_KEY = 'bakerOldLeaderboard';
const FEEDBACK_KEY = 'bakerOldFeedback';

// --- Generic Storage Functions ---

const getFromStorage = <T>(key: string): T[] => {
  if (!isBrowser) return [];
  try {
    const json = localStorage.getItem(key);
    return json ? JSON.parse(json) : [];
  } catch (error) {
    console.error(`Could not parse ${key} from localStorage`, error);
    // If parsing fails, clear the corrupted key to prevent future errors
    localStorage.removeItem(key);
    return [];
  }
};

const saveToStorage = <T>(key: string, data: T[]) => {
  if (!isBrowser) return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Could not save ${key} to localStorage`, error);
  }
};

// --- Score Functions ---

export const addScoreToLocalStorage = (userId: string, playerName: string, score: number) => {
  const scores = getFromStorage<Score>(LEADERBOARD_KEY);
  const existingScoreIndex = scores.findIndex(s => s.userId === userId);

  // Perbaikan Kritis: Menggunakan nama variabel yang benar (existingScoreIndex)
  if (existingScoreIndex !== -1) {
    // Pemain sudah ada. SELALU perbarui nama pemain mereka.
    scores[existingScoreIndex].playerName = playerName;
    
    // HANYA perbarui skor jika yang baru lebih tinggi.
    if (scores[existingScoreIndex].score < score) {
      scores[existingScoreIndex].score = score;
      scores[existingScoreIndex].createdAt = new Date().toISOString();
    }
  } else {
    // Pemain baru, tambahkan ke papan peringkat.
    const newScore: Score = {
      id: `${userId}-${new Date().getTime()}`,
      userId,
      playerName,
      score,
      createdAt: new Date().toISOString(),
    };
    scores.push(newScore);
  }

  saveToStorage(LEADERBOARD_KEY, scores);
};

export const getLeaderboardFromLocalStorage = (): Score[] => {
  const scores = getFromStorage<Score>(LEADERBOARD_KEY);
  // Sort by score descending, then by date ascending for tie-breaking
  return scores.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
};

export const getAllScores = (): Score[] => {
    return getLeaderboardFromLocalStorage();
};


// --- Feedback Functions ---

export const addFeedbackToLocalStorage = (userId: string, playerName: string, flavor: string) => {
  const allFeedback = getFromStorage<Feedback>(FEEDBACK_KEY);
  const newFeedback: Feedback = {
    id: `${userId}-${new Date().getTime()}`,
    userId,
    playerName,
    flavor,
    createdAt: new Date().toISOString(),
  };
  allFeedback.push(newFeedback);
  saveToStorage(FEEDBACK_KEY, allFeedback);
};


export const getAllFeedback = (): Feedback[] => {
  const feedback = getFromStorage<Feedback>(FEEDBACK_KEY);
  // Sort by most recent first
  return feedback.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};
