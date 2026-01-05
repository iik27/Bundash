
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

const isMockAuth = process.env.NEXT_PUBLIC_MOCK_AUTH === 'true';
let mockScores: Score[] = [
    { id: "1", userId: "mock-user-1", playerName: "Pemain Jago", score: 1200, createdAt: new Date() },
    { id: "2", userId: "mock-user-2", playerName: "Raja Roti", score: 950, createdAt: new Date() },
    { id: "3", userId: "mock-user-3", playerName: "Master Concha", score: 800, createdAt: new Date() },
];


export const addScoreToLeaderboard = async (userId: string, playerName: string, score: number) => {
  if (isMockAuth || !db) {
    console.log("Mock Mode: Menambahkan skor ke leaderboard tiruan.");
    const newScore: Score = {
        id: (mockScores.length + 1).toString(),
        userId,
        playerName,
        score,
        createdAt: new Date(),
    };
    mockScores.push(newScore);
    mockScores.sort((a, b) => b.score - a.score);
    mockScores = mockScores.slice(0, 10);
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
    if (isMockAuth || !db) {
        console.log("Mock Mode: Mengambil leaderboard tiruan.");
        callback(mockScores);
        return () => {}; // Return an empty unsubscribe function
    }
    
  const q = query(collection(db, LEADERBOARD_COLLECTION), orderBy("score", "desc"), limit(10));
  
  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const scores: Score[] = [];
    querySnapshot.forEach((doc) => {
      scores.push({ id: doc.id, ...doc.data() } as Score);
    });
    callback(scores);
  }, (error) => {
    console.error("Error fetching leaderboard:", error);
    // In case of error (e.g. offline), we can fallback to empty or cached scores
    callback([]);
  });

  return unsubscribe;
};
