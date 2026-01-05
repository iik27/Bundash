
import { collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp, Unsubscribe } from "firebase/firestore";
import { db } from "./config";

const LEADERBOARD_COLLECTION = "leaderboard";

export interface Score {
  id: string;
  userId: string;
  playerName?: string;
  score: number;
  createdAt: any;
}

let mockScores: Score[] = [
  { id: "1", userId: "mock-1", playerName: "Pemain Jago", score: 2500, createdAt: new Date() },
  { id: "2", userId: "mock-2", playerName: "Master Roti", score: 2100, createdAt: new Date() },
  { id: "3", userId: "mock-3", playerName: "Concha Catcher", score: 1800, createdAt: new Date() },
  { id: "4", userId: "mock-4", playerName: "Anak Roti", score: 1500, createdAt: new Date() },
  { id: "5", userId: "mock-5", playerName: "Pemula", score: 1200, createdAt: new Date() },
].sort((a, b) => b.score - a.score);


export const addScoreToLeaderboard = async (userId: string, playerName: string, score: number) => {
  if (!db) {
    console.log("Mock mode: Pretending to add score for user", userId, score);
    return;
  }
  try {
    await addDoc(collection(db, LEADERBOARD_COLLECTION), {
      userId,
      playerName,
      score,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.error("Error adding score to leaderboard: ", error);
    throw error;
  }
};

export const getLeaderboard = (callback: (scores: Score[]) => void): Unsubscribe | undefined => {
  if (!db) {
    console.log("Mock mode: Not fetching leaderboard.");
    callback([]);
    return;
  }
  const q = query(collection(db, LEADERBOARD_COLLECTION), orderBy("score", "desc"), limit(10));
  
  return onSnapshot(q, (querySnapshot) => {
    const scores: Score[] = [];
    querySnapshot.forEach((doc) => {
      scores.push({ id: doc.id, ...doc.data() } as Score);
    });
    callback(scores);
  }, (error) => {
    console.error("Error fetching leaderboard:", error);
  });
};


// Functions for mock mode
export const getMockScores = () => {
  return mockScores;
}

export const saveMockScore = (newScore: { userId: string; playerName: string; score: number }) => {
  const scoreEntry: Score = {
    ...newScore,
    id: `mock-${Date.now()}`,
    createdAt: new Date(),
  };
  mockScores.push(scoreEntry);
  mockScores.sort((a, b) => b.score - a.score);
  if (mockScores.length > 10) {
    mockScores = mockScores.slice(0, 10);
  }
}
