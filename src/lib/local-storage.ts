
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

type ScoreDatabase = {
  [userId: string]: Score;
};

const isBrowser = typeof window !== 'undefined';
const LEADERBOARD_KEY = 'bakerOldScoresDB';
const FEEDBACK_KEY = 'bakerOldFeedback';

// --- Generic Storage Functions ---

const getFromStorage = <T>(key: string, defaultValue: T): T => {
  if (!isBrowser) return defaultValue;
  try {
    const json = localStorage.getItem(key);
    return json ? JSON.parse(json) : defaultValue;
  } catch (error) {
    console.error(`Could not parse ${key} from localStorage`, error);
    localStorage.removeItem(key);
    return defaultValue;
  }
};

const saveToStorage = <T>(key: string, data: T) => {
  if (!isBrowser) return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error(`Could not save ${key} to localStorage`, error);
  }
};

// --- Score Functions (Object-based Logic) ---

/**
 * Updates an existing score or inserts a new one.
 * This is now called automatically on game over.
 */
export const upsertScore = (userId: string, playerName: string, score: number) => {
  const scoresDB = getFromStorage<ScoreDatabase>(LEADERBOARD_KEY, {});
  const existingScore = scoresDB[userId];

  if (existingScore) {
    // Player exists. Use existing name if new one is empty.
    const finalPlayerName = playerName.trim() || existingScore.playerName || `Pemain-${userId.substring(0, 6)}`;
    
    // ONLY update score if the new score is higher.
    if (score > existingScore.score) {
      existingScore.score = score;
      existingScore.createdAt = new Date().toISOString();
    }
    existingScore.playerName = finalPlayerName;
    scoresDB[userId] = existingScore;
  } else {
    // New player, add them.
    const newScore: Score = {
      id: `${userId}-${new Date().getTime()}`,
      userId,
      playerName: playerName || `Pemain-${userId.substring(0, 6)}`,
      score,
      createdAt: new Date().toISOString(),
    };
    scoresDB[userId] = newScore;
  }

  saveToStorage(LEADERBOARD_KEY, scoresDB);
};

/**
 * Updates only the player's name if they exist.
 * Used when a player sets their name for the first time.
 */
export const upsertPlayerName = (userId: string, playerName: string) => {
    const scoresDB = getFromStorage<ScoreDatabase>(LEADERBOARD_KEY, {});
    const existingScore = scoresDB[userId];

    if (existingScore && playerName.trim()) {
        existingScore.playerName = playerName.trim();
        scoresDB[userId] = existingScore;
        saveToStorage(LEADERBOARD_KEY, scoresDB);
    }
};

export const getLeaderboardFromLocalStorage = (): Score[] => {
  const scoresDB = getFromStorage<ScoreDatabase>(LEADERBOARD_KEY, {});
  const scoresArray = Object.values(scoresDB);

  return scoresArray.sort((a, b) => {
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
  const allFeedback = getFromStorage<Feedback[]>(FEEDBACK_KEY, []);
  const newFeedback: Feedback = {
    id: `${userId}-${new Date().getTime()}`,
    userId,
    playerName: playerName,
    flavor,
    createdAt: new Date().toISOString(),
  };
  allFeedback.push(newFeedback);
  saveToStorage(FEEDBACK_KEY, allFeedback);
};

export const getAllFeedback = (): Feedback[] => {
  const feedback = getFromStorage<Feedback[]>(FEEDBACK_KEY, []);
  return feedback.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};
