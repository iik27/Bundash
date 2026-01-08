
"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FeedbackModal } from "./feedback-modal";
import html2canvas from "html2canvas";
import { Loader2, Share2 } from "lucide-react";
import { MexicanBunIcon } from "./icons";
import { useToast } from "@/hooks/use-toast";

export default function GameOverScreen({ 
  score, 
  playerName, 
  onRestart,
}: { 
  score: number; 
  playerName: string; 
  onRestart: () => void;
}) {
  const { toast } = useToast();
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [scoreHasBeenSubmitted, setScoreHasBeenSubmitted] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const twibbonRef = useRef<HTMLDivElement>(null);

  const handleScoreSubmission = () => {
    setScoreHasBeenSubmitted(true);
    setShowFeedbackModal(false);
  };

  const openFeedbackModal = () => {
    setShowFeedbackModal(true);
  };

  const handleShare = async () => {
    if (!twibbonRef.current) return;
    setIsSharing(true);

    try {
      const canvas = await html2canvas(twibbonRef.current, {
        useCORS: true,
        // Explicitly set background color to match the card's background
        backgroundColor: 'hsl(40 33% 96%)',
      });
      
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
      
      if (blob && navigator.canShare && navigator.canShare({ files: [new File([blob], 'baker-old-score.png', { type: 'image/png' })] })) {
        const file = new File([blob], 'baker-old-score.png', { type: 'image/png' });
        await navigator.share({
          files: [file],
          title: 'Skor Bun Dash!',
          text: `Saya mendapatkan ${score} poin di Baker Old: Bun Dash! Bisakah kamu mengalahkan skorku?`,
          url: window.location.origin,
        });
      } else {
        toast({
            title: "Gagal Berbagi",
            description: "Peramban Anda tidak mendukung fitur berbagi ini. Silakan screenshot secara manual.",
            variant: "destructive"
        });
      }
    } catch (error) {
        console.error('Sharing failed', error);
        toast({
            title: "Gagal Berbagi",
            description: "Terjadi kesalahan saat mencoba berbagi.",
            variant: "destructive"
        });
    } finally {
        setIsSharing(false);
    }
  };


  return (
    <div className="w-full max-w-md">
        <div 
            ref={twibbonRef}
            className="bg-card text-center shadow-lg animate-in fade-in zoom-in-95 rounded-lg overflow-hidden relative border-4 border-primary/50 aspect-[9/16] w-full max-w-sm mx-auto flex items-center justify-center p-4"
        >
            <Card className="border-0 shadow-none rounded-none bg-transparent w-full">
            <CardHeader className="pt-8">
                <div className="absolute top-4 left-4 w-16 h-16 opacity-20">
                    <MexicanBunIcon/>
                </div>
                <div className="absolute top-4 right-4 w-16 h-16 opacity-20 transform -scale-x-100">
                    <MexicanBunIcon/>
                </div>
                <CardTitle className="font-headline text-5xl text-accent">Permainan Selesai</CardTitle>
                <CardDescription>Skor akhir Anda, {playerName || 'Pemain'}</CardDescription>
                <p className="text-8xl font-bold text-primary">{score}</p>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 pb-8">
                <p className="font-bold text-accent text-xl">Baker Old: Bun Dash!</p>
                <div className="absolute bottom-4 left-4 w-16 h-16 opacity-20 transform -scale-y-100">
                    <MexicanBunIcon/>
                </div>
                <div className="absolute bottom-4 right-4 w-16 h-16 opacity-20 transform -scale-x-100 -scale-y-100">
                    <MexicanBunIcon/>
                </div>
            </CardContent>
            </Card>
        </div>

        <div className="mt-6 flex flex-col items-center gap-3">
          {scoreHasBeenSubmitted ? (
              <div className="flex flex-col items-center gap-4 w-full">
                <p className="text-lg text-green-700 dark:text-green-400">Skor Anda telah dikirim!</p>
                <Link href="/leaderboard" passHref>
                    <Button className="w-full">Lihat Papan Peringkat</Button>
                </Link>
                <Button onClick={onRestart} variant="outline" size="lg" className="w-full">Main Lagi</Button>
              </div>
          ) : (
            <div className="flex flex-col items-center gap-4 w-full">
                <Button onClick={openFeedbackModal} size="lg" className="w-full">Kirim Skor & Beri Umpan Balik</Button>
                <Button onClick={onRestart} variant="outline" size="lg" className="w-full">Main Lagi</Button>
            </div>
          )}
           <Button onClick={handleShare} disabled={isSharing} variant="secondary" className="w-full">
            {isSharing ? <Loader2 className="animate-spin" /> : <Share2 />}
            Bagikan Hasil
          </Button>
        </div>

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
