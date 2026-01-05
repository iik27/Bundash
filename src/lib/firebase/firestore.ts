
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, Unsubscribe, Unsubscribe, writeBatch, getDocs } from "firebase/firestore";
import { db } from "./config";

const LEADERBOARD_COLLECTION = "leaderboard";

export interface Score {
  id: string;
  userId: string;
  playerName?: string;
  score: number;
  createdAt: any;
}

export const addScoreToLeaderboard = async (userId: string, playerName: string, score: number) => {
  if (!db) {
    console.error("Firestore DB is not initialized.");
    return;
  }
  
  // In a real app, you might want to use a transaction to check
  // if the new score is higher than the user's existing score.
  // For simplicity, we'll just add the new score.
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
        console.error("Firestore DB is not initialized.");
        callback([]);
        return () => {};
    }
    
  const q = query(collection(db, LEADERBOARD_COLLECTION), orderBy("score", "desc"));
  
  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const scores: Score[] = [];
    const userScores: { [userId: string]: Score } = {};

    querySnapshot.forEach((doc) => {
      const data = doc.data() as Omit<Score, 'id'>;
      // Keep only the highest score for each user
      if (!userScores[data.userId] || data.score > userScores[data.userId].score) {
          userScores[data.userId] = { id: doc.id, ...data };
      }
    });

    const uniqueScores = Object.values(userScores);
    uniqueScores.sort((a,b) => b.score - a.score);

    callback(uniqueScores);
  }, (error) => {
    console.error("Error fetching leaderboard:", error);
    callback([]);
  });

  return unsubscribe;
};
