"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FeedbackModal } from "./feedback-modal";

export default function GameOverScreen({ 
  score, 
  playerName, 
  onRestart,
}: { 
  score: number; 
  playerName: string; 
  onRestart: () => void;
}) {
  const [showFeedback, setShowFeedback] = useState(false);
  const [scoreSubmitted, setScoreSubmitted] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!scoreSubmitted) {
        setShowFeedback(true);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [scoreSubmitted, playerName]);

  const handleScoreSubmitted = () => {
    setScoreSubmitted(true);
    setShowFeedback(false);
  };

  return (
    <div className="w-full max-w-md">
      <Card className="text-center shadow-lg animate-in fade-in zoom-in-95">
        <CardHeader>
          <CardTitle className="font-headline text-5xl text-accent">Permainan Selesai</CardTitle>
          <CardDescription>Skor akhir Anda, {playerName || 'Pemain'}</CardDescription>
          <p className="text-6xl font-bold text-primary">{score}</p>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-4">
          {scoreSubmitted ? (
              <div className="flex flex-col items-center gap-4">
                <p className="text-lg text-green-700 dark:text-green-400">Skor Anda telah dikirim!</p>
                <Link href="/leaderboard" passHref>
                    <Button>Lihat Papan Peringkat</Button>
                </Link>
              </div>
          ) : (
              <p className="text-muted-foreground">Kirim skormu dengan memberi kami umpan balik!</p>
          )}
          <Button onClick={onRestart} variant="outline" size="lg">Main Lagi</Button>
        </CardContent>
      </Card>
      {showFeedback && playerName && <FeedbackModal score={score} playerName={playerName} onSubmitted={handleScoreSubmitted} />}
    </div>
  );
}
