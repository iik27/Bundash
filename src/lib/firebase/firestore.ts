
"use client";

export interface Score {
  id: string;
  userId: string;
  playerName?: string;
  score: number;
  createdAt: any;
}

const isBrowser = typeof window !== 'undefined';
const LEADERBOARD_KEY = 'bakerOldLeaderboard';

// Function to get scores from localStorage
const getScoresFromStorage = (): Score[] => {
  if (!isBrowser) return [];
  try {
    const scoresJSON = localStorage.getItem(LEADERBOARD_KEY);
    return scoresJSON ? JSON.parse(scoresJSON) : [];
  } catch (error) {
    console.error("Could not parse leaderboard from localStorage", error);
    return [];
  }
};

// Function to save scores to localStorage
const saveScoresToStorage = (scores: Score[]) => {
  if (!isBrowser) return;
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(scores));
  } catch (error) {
    console.error("Could not save leaderboard to localStorage", error);
  }
};

// Local in-memory store for scores, initialized from localStorage
let mockScores: Score[] = getScoresFromStorage();
let nextId = mockScores.length > 0 ? Math.max(...mockScores.map(s => parseInt(s.id, 10))) + 1 : 1;

// Array to hold listener callbacks
let listeners: ((scores: Score[]) => void)[] = [];

// Function to notify all listeners about score changes
const notifyListeners = () => {
  listeners.forEach(callback => callback(mockScores));
};

const addMockScore = (userId: string, playerName: string, score: number) => {
  const existingScoreIndex = mockScores.findIndex(s => s.userId === userId);

  if (existingScoreIndex !== -1) {
    if (mockScores[existingScoreIndex].score >= score) {
      return; // Do nothing if the new score is not higher
    }
    // If score is higher, remove the old one. The new one will be added.
    mockScores.splice(existingScoreIndex, 1);
  }

  const newScore: Score = {
    id: (nextId++).toString(),
    userId,
    playerName,
    score,
    createdAt: new Date().toISOString(),
  };
  mockScores.push(newScore);

  // Re-sort the leaderboard
  mockScores.sort((a, b) => b.score - a.score);

  saveScoresToStorage(mockScores);
  notifyListeners(); // Notify listeners of the change
};

const getMockScores = (callback: (scores: Score[]) => void) => {
  // Add the new callback to the listeners array
  listeners.push(callback);
  
  // Immediately call back with the current scores
  callback(mockScores);

  // Return an unsubscribe function
  return () => {
    listeners = listeners.filter(l => l !== callback);
  };
};


export const addScoreToLeaderboard = async (userId: string, playerName: string, score: number) => {
  addMockScore(userId, playerName, score);
};

export const getLeaderboard = (callback: (scores: Score[]) => void) => {
    return getMockScores(callback);
};
