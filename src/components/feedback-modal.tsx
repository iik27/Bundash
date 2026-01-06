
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

  const handleSubmit = useCallback(async () => {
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
        const successMessage = result.discountCode 
          ? `Anda mendapatkan diskon! Kode: ${result.discountCode}`
          : `Skor untuk ${playerName} berhasil dikirim!`;
        toast({
          title: "Sukses!",
          description: successMessage,
        });
        onSubmitted(); // Tutup modal dan perbarui UI setelah sukses
      } else {
        toast({
          title: "Gagal Mengirim Skor",
          description: result.message,
          variant: "destructive",
        });
      }
    });
  }, [isPending, user, score, playerName, selectedBun, onSubmitted, toast]);
  
  // Fungsi ini dipanggil saat dialog mencoba menutup (misalnya, klik di luar atau tombol Esc)
  const handleOpenChange = (open: boolean) => {
    // Hanya izinkan penutupan jika tidak sedang dalam proses pengiriman.
    // Jika dialog ditutup, panggil onSubmitted untuk membersihkan state di parent.
    if (!open && !isPending) {
        onSubmitted();
    }
  };

  return (
    <Dialog open={true} onOpenChange={handleOpenChange}>
      <DialogContent 
        className="sm:max-w-[425px] md:max-w-2xl" 
        onInteractOutside={(e) => {
          // Mencegah penutupan dialog saat mengklik di luar jika sedang loading.
          if(isPending) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
            // Mencegah penutupan dialog dengan tombol Escape jika sedang loading.
            if(isPending) e.preventDefault();
        }}
      >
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
                onClick={() => !isPending && setSelectedBun(bun.name)}
                className={cn(
                  "cursor-pointer transition-all",
                  selectedBun === bun.name ? "ring-2 ring-primary border-primary" : "hover:shadow-md",
                  isPending ? "cursor-not-allowed opacity-60" : ""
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
              "Kirim Skor"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
