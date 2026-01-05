
"use client";

import type { Unsubscribe } from "firebase/firestore";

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

const addMockScore = (userId: string, playerName: string, score: number) => {
  // Check if user already has a score that is higher or equal
  const existingScoreIndex = mockScores.findIndex(s => s.userId === userId);

  if (existingScoreIndex !== -1) {
    if (mockScores[existingScoreIndex].score >= score) {
      return; // Don't add if a better or equal score exists
    }
    // Remove the old, lower score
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

  // Sort scores descending
  mockScores.sort((a, b) => b.score - a.score);

  // Save updated scores to localStorage
  saveScoresToStorage(mockScores);
};

const getMockScores = (callback: (scores: Score[]) => void) => {
  // Immediately call back with the current scores
  callback(mockScores);

  // Since we are not using a real-time database, we can't truly subscribe to changes.
  // We'll just return a dummy unsubscribe function.
  // The component will re-fetch if it's remounted, which will show the latest scores from memory.
  return () => {};
};


export const addScoreToLeaderboard = async (userId: string, playerName: string, score: number) => {
  // Always use the mock implementation for now.
  addMockScore(userId, playerName, score);
};

export const getLeaderboard = (callback: (scores: Score[]) => void): Unsubscribe => {
    // Always use the mock implementation for now.
    return getMockScores(callback);
};
