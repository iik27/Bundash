"use client";

import Image from "next/image";
import { useState, useTransition, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useGameTimer } from "@/hooks/use-game-timer";
import { submitScoreAndFeedback } from "@/app/actions";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Progress } from "./ui/progress";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import placeholderImages from "@/lib/placeholder-images.json";

const FEEDBACK_TIMEOUT = 15; // 15 detik

export function FeedbackModal({
  score,
  playerName,
  onSubmitted,
}: {
  score: number;
  playerName: string;
  onSubmitted: () => void;
}) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [selectedBun, setSelectedBun] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);

  const bunOptions = [
    { id: "vanilla-bun", name: "Vanila Klasik" },
    { id: "chocolate-bun", name: "Cokelat Rempah" },
  ];

  const handleSubmit = (isTimeout: boolean = false) => {
    if (!user) {
      toast({
        title: "Error",
        description: "Anda harus masuk untuk mengirimkan skor.",
        variant: "destructive",
      });
      return;
    }
    
    const feedback = selectedBun || "Tidak ada pilihan";

    startTransition(async () => {
      const result = await submitScoreAndFeedback({
        score,
        feedback: feedback,
        timeRemaining: isTimeout ? 0 : timeLeft,
        userId: user.uid,
        playerName: playerName,
      });

      if (result.success) {
        const successMessage = `Skor untuk ${playerName} berhasil dikirim!`;
        toast({
          title: "Sukses!",
          description: result.discountCode ? `${successMessage} Anda mendapatkan diskon! Kode: ${result.discountCode}` : successMessage,
        });
        onSubmitted();
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        });
        // still close modal but dont mark as submitted
        onSubmitted();
      }
    });
  };

  const handleTimeout = () => {
    setTimedOut(true);
    if (!selectedBun) {
      // If user hasn't selected anything, submit with empty feedback after timeout
      handleSubmit(true);
    }
  };
  
  const { timeLeft } = useGameTimer(FEEDBACK_TIMEOUT, handleTimeout);

  // Auto-submit if the timer runs out and a selection has been made
  useEffect(() => {
    if (timedOut && selectedBun) {
      handleSubmit(true);
    }
  }, [timedOut, selectedBun, handleSubmit]);


  return (
    <Dialog open={true} onOpenChange={(open) => !open && onSubmitted()}>
      <DialogContent className="sm:max-w-[425px] md:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Buka Skor Anda!</DialogTitle>
          <DialogDescription>
            Bantu kami berinovasi! Pilih rasa roti favorit baru Anda untuk mengirimkan skor Anda.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
          {bunOptions.map((bun) => {
            const imageData = placeholderImages.placeholderImages.find(p => p.id === bun.id);
            return (
              <Card
                key={bun.id}
                onClick={() => !timedOut && setSelectedBun(bun.name)}
                className={cn(
                  "cursor-pointer transition-all",
                  selectedBun === bun.name ? "ring-2 ring-primary border-primary" : "hover:shadow-md",
                  timedOut && "opacity-50 cursor-not-allowed"
                )}
              >
                <CardContent className="p-4 flex flex-col items-center gap-2">
                  {imageData && (
                    <Image
                      src={imageData.imageUrl}
                      alt={imageData.description}
                      width={150}
                      height={150}
                      className="rounded-lg object-cover"
                      data-ai-hint={imageData.imageHint}
                    />
                  )}
                  <p className="font-semibold">{bun.name}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="space-y-2">
            <p className="text-sm text-center text-muted-foreground">Sisa waktu: {timeLeft}d</p>
            <Progress value={(timeLeft / FEEDBACK_TIMEOUT) * 100} />
        </div>
        
        <DialogFooter>
          <Button
            onClick={() => handleSubmit()}
            disabled={!selectedBun || isPending || timedOut}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              "Kirim Skor"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
