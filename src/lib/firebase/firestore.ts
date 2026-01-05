
import { collection, addDoc, query, orderBy, limit, onSnapshot, serverTimestamp, Unsubscribe } from "firebase/firestore";
import { db } from "./config";

const LEADERBOARD_COLLECTION = "leaderboard";

export interface Score {
  id: string;
  userId: string;
  score: number;
  createdAt: any;
}

export const addScoreToLeaderboard = async (userId: string, score: number) => {
  if (!db) {
    console.log("Mock mode: Pretending to add score for user", userId, score);
    return;
  }
  try {
    await addDoc(collection(db, LEADERBOARD_COLLECTION), {
      userId,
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
