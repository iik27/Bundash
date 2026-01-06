
"use client";

import Image from "next/image";
import { useState, useTransition, useEffect, useCallback } from "react";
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

  const bunOptions = [
    { id: "vanilla-bun", name: "Roti Vanilla" },
    { id: "chocolate-bun", name: "Roti Coklat" },
  ];

  const handleSubmit = useCallback(() => {
    if (isPending) return;
    if (!user) {
      toast({
        title: "Error",
        description: "Anda harus masuk untuk mengirimkan skor.",
        variant: "destructive",
      });
      return;
    }
    
    // Allow submission even without bun selection, per new logic
    startTransition(async () => {
      const result = await submitScoreAndFeedback({
        score,
        userId: user.uid,
        playerName: playerName,
      });

      if (result.success) {
        const successMessage = `Skor untuk ${playerName} berhasil dikirim!`;
        toast({
          title: "Sukses!",
          description: result.discountCode ? `${successMessage} Anda mendapatkan diskon! Kode: ${result.discountCode}` : successMessage,
        });
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        });
      }
      onSubmitted();
    });
  }, [isPending, user, score, playerName, onSubmitted, toast]);
  
  const handleDialogClose = useCallback(() => {
    if (!isPending) {
        // If a selection has been made, submit it before closing.
        if (selectedBun) {
            handleSubmit();
        } else {
            // Otherwise, just close the modal.
            onSubmitted();
        }
    }
  }, [isPending, selectedBun, handleSubmit, onSubmitted]);

  const { timeLeft } = useGameTimer(FEEDBACK_TIMEOUT, handleDialogClose);

  return (
    <Dialog open={true} onOpenChange={(open) => !open && handleDialogClose()}>
      <DialogContent className="sm:max-w-[425px] md:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Kirim Skor Anda!</DialogTitle>
          <DialogDescription>
            Bantu kami berinovasi! Pilih rasa favorit baru Anda untuk mengirim skor. Jendela ini akan tertutup dalam {timeLeft} detik.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
          {bunOptions.map((bun) => {
            const imageData = placeholderImages.placeholderImages.find(p => p.id === bun.id);
            return (
              <Card
                key={bun.id}
                onClick={() => setSelectedBun(bun.name)}
                className={cn(
                  "cursor-pointer transition-all",
                  selectedBun === bun.name ? "ring-2 ring-primary border-primary" : "hover:shadow-md"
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
            onClick={handleSubmit}
            disabled={isPending || !selectedBun}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              "Kirim Skor Sekarang"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
