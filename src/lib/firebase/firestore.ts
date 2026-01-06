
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
  const sortedScores = [...mockScores].sort((a, b) => b.score - a.score);
  listeners.forEach(callback => callback(sortedScores));
};

const addMockScore = (userId: string, playerName: string, score: number) => {
  const existingScoreIndex = mockScores.findIndex(s => s.userId === userId);

  if (existingScoreIndex !== -1) {
    // If the user exists, check if the new score is higher
    if (mockScores[existingScoreIndex].score < score) {
      // Update the score if the new one is higher
      mockScores[existingScoreİndex].score = score;
      mockScores[existingScoreIndex].playerName = playerName; // Also update player name
      mockScores[existingScoreIndex].createdAt = new Date().toISOString();
    } else {
      // If the new score is not higher, do nothing
      return;
    }
  } else {
    // If the user doesn't exist, add a new score entry
    const newScore: Score = {
      id: (nextId++).toString(),
      userId,
      playerName,
      score,
      createdAt: new Date().toISOString(),
    };
    mockScores.push(newScore);
  }

  // Save the updated scores to localStorage
  saveScoresToStorage(mockScores);
  // Notify listeners of the change
  notifyListeners();
};

const getMockScores = (callback: (scores: Score[]) => void) => {
  listeners.push(callback);
  
  // Immediately call back with the current, sorted scores
  const sortedScores = [...mockScores].sort((a, b) => b.score - a.score);
  callback(sortedScores);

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
