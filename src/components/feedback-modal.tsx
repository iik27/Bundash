
"use client";

import Image from "next/image";
import { useState, useTransition, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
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
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import placeholderImages from "@/lib/placeholder-images.json";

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
    if (isPending || !user) {
      toast({
        title: "Error",
        description: "Tidak dapat mengirim, pengguna belum siap.",
        variant: "destructive",
      });
      return;
    }
    
    startTransition(async () => {
      const result = await submitScoreAndFeedback({
        score,
        userId: user.uid,
        playerName: playerName,
        feedback: selectedBun || undefined,
      });

      if (result.success) {
        const successMessage = `Skor untuk ${playerName} berhasil dikirim!`;
        toast({
          title: "Sukses!",
          description: result.discountCode ? `${successMessage} Anda mendapatkan diskon! Kode: ${result.discountCode}` : successMessage,
        });
      } else {
        toast({
          title: "Gagal Mengirim Skor",
          description: result.message,
          variant: "destructive",
        });
      }
      onSubmitted();
    });
  }, [isPending, user, score, playerName, selectedBun, onSubmitted, toast]);
  
  const handleDialogClose = useCallback(() => {
    if (!isPending) {
        onSubmitted();
    }
  }, [isPending, onSubmitted]);

  return (
    <Dialog open={true} onOpenChange={(open) => !open && handleDialogClose()}>
      <DialogContent className="sm:max-w-[425px] md:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Kirim Skor & Beri Umpan Balik</DialogTitle>
          <DialogDescription>
            Bantu kami berinovasi! Pilih rasa favorit (opsional) untuk mengirim skor Anda.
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
        
        <DialogFooter>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            className="w-full"
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              selectedBun ? `Kirim Skor dengan Rasa ${selectedBun.split(' ')[1]}` : "Kirim Skor Saja"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
