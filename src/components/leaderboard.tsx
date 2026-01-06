
"use client";

import { useEffect, useState } from "react";
import { getLeaderboardFromLocalStorage, type Score } from "@/lib/local-storage";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Award, MoreHorizontal } from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import { useAuth } from "@/hooks/use-auth";

export default function Leaderboard() {
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    // Data is fetched once from localStorage
    const newScores = getLeaderboardFromLocalStorage();
    setScores(newScores);
    setLoading(false);

    // Optional: Listen to storage events to update leaderboard across tabs
    const handleStorageChange = () => {
      const updatedScores = getLeaderboardFromLocalStorage();
      setScores(updatedScores);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  const top10Scores = scores.slice(0, 10);
  const currentUserScoreIndex = user ? scores.findIndex(score => score.userId === user.uid) : -1;
  const isUserInTop10 = currentUserScoreIndex !== -1 && currentUserScoreIndex < 10;
  
  return (
    <Card className="w-full max-w-md shadow-lg animate-in fade-in zoom-in-95">
      <CardHeader>
        <CardTitle className="font-headline text-3xl flex items-center gap-2">
          <Award className="text-primary" />
          Pemain Teratas
        </CardTitle>
        <CardDescription>Lihat siapa yang terbaik dalam permainan!</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-2">
                <Skeleton className="h-6 w-6 rounded-full" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/4 ml-auto" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[50px]">Peringkat</TableHead>
                  <TableHead>Pemain</TableHead>
                  <TableHead className="text-right">Skor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {top10Scores.map((score, index) => (
                  <TableRow key={score.id} className={user?.uid === score.userId ? "bg-secondary/80" : ""}>
                    <TableCell className="font-medium text-lg">{index + 1}</TableCell>
                    <TableCell>{score.playerName || `Pemain-${score.userId.substring(0, 6)}`}</TableCell>
                    <TableCell className="text-right font-bold text-lg text-primary">{score.score}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {!isUserInTop10 && currentUserScoreIndex !== -1 && (
              <>
                <div className="flex items-center justify-center my-2">
                    <MoreHorizontal className="text-muted-foreground" />
                </div>
                <Table>
                    <TableBody>
                        <TableRow className="bg-secondary/80">
                            <TableCell className="font-medium text-lg">{currentUserScoreIndex + 1}</TableCell>
                            <TableCell>{scores[currentUserScoreIndex].playerName} (Anda)</TableCell>
                            <TableCell className="text-right font-bold text-lg text-primary">{scores[currentUserScoreIndex].score}</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
              </>
            )}

            {scores.length === 0 && !loading && (
              <p className="text-center text-muted-foreground p-4">Belum ada skor. Jadilah yang pertama!</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
