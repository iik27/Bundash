
"use client";

import { useState } from "react";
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
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [scoreHasBeenSubmitted, setScoreHasBeenSubmitted] = useState(false);

  const handleScoreSubmission = () => {
    setScoreHasBeenSubmitted(true);
    setShowFeedbackModal(false); // Tutup modal setelah pengiriman berhasil
  };

  const openFeedbackModal = () => {
    setShowFeedbackModal(true);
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
          {scoreHasBeenSubmitted ? (
              <div className="flex flex-col items-center gap-4">
                <p className="text-lg text-green-700 dark:text-green-400">Skor Anda telah dikirim!</p>
                <Link href="/leaderboard" passHref>
                    <Button>Lihat Papan Peringkat</Button>
                </Link>
                <Button onClick={onRestart} variant="outline" size="lg">Main Lagi</Button>
              </div>
          ) : (
            <div className="flex flex-col items-center gap-4 w-full">
                <Button onClick={openFeedbackModal} size="lg" className="w-full">Kirim Skor & Beri Umpan Balik</Button>
                <Button onClick={onRestart} variant="outline" size="lg" className="w-full">Kembali ke Menu</Button>
            </div>
          )}
        </CardContent>
      </Card>
      {showFeedbackModal && (
        <FeedbackModal 
          score={score} 
          playerName={playerName} 
          onSubmitted={handleScoreSubmission} 
        />
      )}
    </div>
  );
}
