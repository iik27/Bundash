
"use client";

// This file is temporarily modified to use local mock data for the leaderboard.
// Firestore functionality is commented out.

import type { Unsubscribe } from "firebase/firestore";

export interface Score {
  id: string;
  userId: string;
  playerName?: string;
  score: number;
  createdAt: any;
}

// Local in-memory store for scores
let mockScores: Score[] = [];
let nextId = 1;

const addMockScore = (userId: string, playerName: string, score: number) => {
  // Remove existing lower score for the same user
  mockScores = mockScores.filter(s => s.userId !== userId || s.score >= score);

  // Check if user already has a score that is higher or equal
  const existingScore = mockScores.find(s => s.userId === userId);
  if (existingScore) {
    return; // Don't add if a better or equal score exists
  }

  const newScore: Score = {
    id: (nextId++).toString(),
    userId,
    playerName,
    score,
    createdAt: new Date(),
  };
  mockScores.push(newScore);

  // Sort scores descending
  mockScores.sort((a, b) => b.score - a.score);
};

const getMockScores = (callback: (scores: Score[]) => void) => {
  // Immediately call back with the current scores
  callback(mockScores);

  // No real-time subscription, so we return a dummy unsubscribe function.
  return () => {};
};


export const addScoreToLeaderboard = async (userId: string, playerName: string, score: number) => {
  if (process.env.NEXT_PUBLIC_MOCK_AUTH === 'true') {
    addMockScore(userId, playerName, score);
  } else {
    // Original Firestore logic can be placed here if needed in the future
    // For now, we'll just use the mock for simplicity
    addMockScore(userId, playerName, score);
  }
};

export const getLeaderboard = (callback: (scores: Score[]) => void): Unsubscribe => {
    if (process.env.NEXT_PUBLIC_MOCK_AUTH === 'true') {
        return getMockScores(callback);
    } else {
        // Original Firestore logic can be placed here if needed in the future
        return getMockScores(callback);
    }
};
