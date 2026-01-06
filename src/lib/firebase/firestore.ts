
"use client";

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

const isBrowser = typeof window !== 'undefined';
const LEADERBOARD_KEY = 'bakerOldLeaderboard';
const FEEDBACK_KEY = 'bakerOldFeedback';

// --- Skor ---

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

const saveScoresToStorage = (scores: Score[]) => {
  if (!isBrowser) return;
  try {
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(scores));
  } catch (error) {
    console.error("Could not save leaderboard to localStorage", error);
  }
};

let mockScores: Score[] = getScoresFromStorage();
let scoreListeners: ((scores: Score[]) => void)[] = [];

const notifyScoreListeners = () => {
  const sortedScores = [...mockScores].sort((a, b) => b.score - a.score);
  scoreListeners.forEach(callback => callback(sortedScores));
};

export const addScoreToLeaderboard = async (userId: string, playerName: string, score: number) => {
  const existingScoreIndex = mockScores.findIndex(s => s.userId === userId);

  if (existingScoreIndex !== -1) {
    if (mockScores[existingScoreIndex].score < score) {
      mockScores[existingScoreIndex].score = score;
      mockScores[existingScoreIndex].playerName = playerName;
      mockScores[existingScoreIndex].createdAt = new Date().toISOString();
    }
  } else {
    const newScore: Score = {
      id: (mockScores.length + 1).toString(),
      userId,
      playerName,
      score,
      createdAt: new Date().toISOString(),
    };
    mockScores.push(newScore);
  }

  saveScoresToStorage(mockScores);
  notifyScoreListeners();
};

export const getLeaderboard = (callback: (scores: Score[]) => void) => {
  scoreListeners.push(callback);
  
  const sortedScores = [...mockScores].sort((a, b) => b.score - a.score);
  callback(sortedScores);

  return () => {
    scoreListeners = scoreListeners.filter(l => l !== callback);
  };
};

// --- Umpan Balik ---

const getFeedbackFromStorage = (): Feedback[] => {
  if (!isBrowser) return [];
  try {
    const feedbackJSON = localStorage.getItem(FEEDBACK_KEY);
    return feedbackJSON ? JSON.parse(feedbackJSON) : [];
  } catch (error) {
    console.error("Could not parse feedback from localStorage", error);
    return [];
  }
};

const saveFeedbackToStorage = (feedback: Feedback[]) => {
  if (!isBrowser) return;
  try {
    localStorage.setItem(FEEDBACK_KEY, JSON.stringify(feedback));
  } catch (error) {
    console.error("Could not save feedback to localStorage", error);
  }
};

export const addFeedback = async (userId: string, playerName: string, flavor: string) => {
  const allFeedback = getFeedbackFromStorage();
  const newFeedback: Feedback = {
    id: (allFeedback.length + 1).toString(),
    userId,
    playerName,
    flavor,
    createdAt: new Date().toISOString(),
  };
  allFeedback.push(newFeedback);
  saveFeedbackToStorage(allFeedback);
};

export const getAllScores = (): Score[] => {
  return getScoresFromStorage().sort((a, b) => b.score - a.score);
};

export const getAllFeedback = (): Feedback[] => {
  return getFeedbackFromStorage().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};
