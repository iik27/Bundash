
"use client";

import { useEffect, useState } from "react";
import { getLeaderboard, type Score } from "@/lib/firebase/firestore";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./ui/table";
import { Award } from "lucide-react";
import { Skeleton } from "./ui/skeleton";

const mockScores: Score[] = [
  { id: "1", userId: "mock-1", score: 2500, createdAt: new Date() },
  { id: "2", userId: "mock-2", score: 2100, createdAt: new Date() },
  { id: "3", userId: "mock-3", score: 1800, createdAt: new Date() },
  { id: "4", userId: "mock-4", score: 1500, createdAt: new Date() },
  { id: "5", userId: "mock-5", score: 1200, createdAt: new Date() },
];

export default function Leaderboard() {
  const [scores, setScores] = useState<Score[]>([]);
  const [loading, setLoading] = useState(true);
  const isMockMode = process.env.NEXT_PUBLIC_MOCK_AUTH === 'true';

  useEffect(() => {
    if (isMockMode) {
      setScores(mockScores);
      setLoading(false);
      return;
    }

    const unsubscribe = getLeaderboard((newScores) => {
      setScores(newScores);
      setLoading(false);
    });

    return () => {
      if(unsubscribe) unsubscribe();
    };
  }, [isMockMode]);

  return (
    <Card className="w-full max-w-md shadow-lg animate-in fade-in zoom-in-95">
      <CardHeader>
        <CardTitle className="font-headline text-3xl flex items-center gap-2">
          <Award className="text-primary" />
          Top Players
        </CardTitle>
        <CardDescription>See who's at the top of their game!</CardDescription>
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
                  <TableHead className="w-[50px]">Rank</TableHead>
                  <TableHead>Player</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {scores.map((score, index) => (
                  <TableRow key={score.id}>
                    <TableCell className="font-medium text-lg">{index + 1}</TableCell>
                    <TableCell>Player-{score.userId.substring(0, 6)}</TableCell>
                    <TableCell className="text-right font-bold text-lg text-primary">{score.score}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {scores.length === 0 && !loading && (
              <p className="text-center text-muted-foreground p-4">No scores yet. Be the first!</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
