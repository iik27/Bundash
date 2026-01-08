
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
    // If the key doesn't exist, json will be null, and we return defaultValue.
    // This "automatically" creates our database structure in memory.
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
 * Updates an existing score or inserts a new one if the user doesn't exist.
 * This function acts as an "upsert".
 */
export const upsertScore = (userId: string, playerName: string, score: number) => {
  // Get the current database object, or an empty object if it doesn't exist.
  const scoresDB = getFromStorage<ScoreDatabase>(LEADERBOARD_KEY, {});
  const existingScore = scoresDB[userId];

  if (existingScore) {
    // Player exists.
    // Update player name only if the new name is not an empty string.
    if (playerName && playerName.trim()) {
      existingScore.playerName = playerName.trim();
    } else {
        // If the new name is empty, but there was an old name, keep the old name.
        // This prevents overwriting a valid name with an empty one.
        existingScore.playerName = existingScore.playerName || `Pemain-${userId.substring(0,6)}`;
    }
    
    // ONLY update score if the new score is higher.
    if (score > existingScore.score) {
      existingScore.score = score;
      existingScore.createdAt = new Date().toISOString(); // Update timestamp on new high score
    }
    scoresDB[userId] = existingScore;
  } else {
    // New player, add them to the database object.
    const newScore: Score = {
      id: `${userId}-${new Date().getTime()}`,
      userId,
      playerName: playerName || `Pemain-${userId.substring(0, 6)}`,
      score,
      createdAt: new Date().toISOString(),
    };
    scoresDB[userId] = newScore;
  }

  // Save the entire updated database object back to localStorage.
  saveToStorage(LEADERBOARD_KEY, scoresDB);
};

export const getLeaderboardFromLocalStorage = (): Score[] => {
  const scoresDB = getFromStorage<ScoreDatabase>(LEADERBOARD_KEY, {});
  // Convert the object of scores into an array.
  const scoresArray = Object.values(scoresDB);

  // Sort by score descending, then by date ascending for tie-breaking.
  return scoresArray.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
};

// Alias for clarity in admin page.
export const getAllScores = (): Score[] => {
    return getLeaderboardFromLocalStorage();
};

// --- Feedback Functions ---

export const addFeedbackToLocalStorage = (userId: string, playerName: string, flavor: string) => {
  const allFeedback = getFromStorage<Feedback[]>(FEEDBACK_KEY, []);
  const newFeedback: Feedback = {
    id: `${userId}-${new Date().getTime()}`,
    userId,
    playerName: playerName, // Use the provided player name directly.
    flavor,
    createdAt: new Date().toISOString(),
  };
  allFeedback.push(newFeedback);
  saveToStorage(FEEDBACK_KEY, allFeedback);
};

export const getAllFeedback = (): Feedback[] => {
  const feedback = getFromStorage<Feedback[]>(FEEDBACK_KEY, []);
  // Sort by most recent first.
  return feedback.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};
