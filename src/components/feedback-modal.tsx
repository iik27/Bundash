
"use client";

import Image from "next/image";
import { useState, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { upsertScore, addFeedbackToLocalStorage } from "@/lib/local-storage";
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
import { ScrollArea } from "./ui/scroll-area";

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
  const [isLoading, setIsLoading] = useState(false);
  const [selectedBun, setSelectedBun] = useState<string | null>(null);

  const bunOptions = [
    { id: "vanilla-bun", name: "Roti Vanilla" },
    { id: "chocolate-bun", name: "Roti Coklat" },
    { id: "cheese-bun", name: "Roti Keju" },
    { id: "pandan-bun", name: "Roti Pandan" },
  ];

  const handleSubmit = useCallback(async () => {
    if (!user) {
      toast({
        title: "Error",
        description: "Tidak dapat mengirim, pengguna belum siap.",
        variant: "destructive",
      });
      return;
    }
    
    setIsLoading(true);

    try {
      // Logic is now fully client-side.
      // Directly call localStorage functions.
      upsertScore(user.uid, playerName, score);

      if (selectedBun) {
        addFeedbackToLocalStorage(user.uid, playerName, selectedBun);
      }
      
      const discountCode = score > 1000 ? `BUNMASTER-${user.uid.substring(0, 4)}-${score}` : null;
      const successMessage = discountCode 
        ? `Anda mendapatkan diskon! Kode: ${discountCode}`
        : `Skor untuk ${playerName} berhasil dikirim!`;

      toast({
        title: "Sukses!",
        description: successMessage,
      });

      // Trigger the parent component to close the modal and update UI
      onSubmitted();

    } catch (error) {
      console.error("Failed to save to localStorage", error);
      toast({
        title: "Gagal Mengirim Skor",
        description: "Terjadi kesalahan saat menyimpan data.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [user, score, playerName, selectedBun, onSubmitted, toast]);
  
  const handleOpenChange = (open: boolean) => {
    if (!open && !isLoading) {
        onSubmitted();
    }
  };

  return (
    <Dialog open={true} onOpenChange={handleOpenChange}>
      <DialogContent 
        className="sm:max-w-[425px] md:max-w-lg flex flex-col" 
        onInteractOutside={(e) => {
          if(isLoading) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
            if(isLoading) e.preventDefault();
        }}
      >
        <DialogHeader>
          <DialogTitle className="font-headline text-3xl">Kirim Skor & Beri Umpan Balik</DialogTitle>
          <DialogDescription>
            Bantu kami berinovasi! Pilih rasa favorit (opsional) untuk mengirim skor Anda.
          </DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[60svh] md:max-h-full pr-4 -mr-4">
          <div className="grid grid-cols-2 gap-4 py-4">
            {bunOptions.map((bun) => {
              const imageData = placeholderImages.placeholderImages.find(p => p.id === bun.id);
              return (
                <Card
                  key={bun.id}
                  onClick={() => !isLoading && setSelectedBun(bun.name)}
                  className={cn(
                    "cursor-pointer transition-all flex flex-col max-w-[120px] mx-auto w-full",
                    selectedBun === bun.name ? "ring-2 ring-primary border-primary" : "hover:shadow-md",
                    isLoading ? "cursor-not-allowed opacity-60" : ""
                  )}
                >
                  <CardContent className="p-2 flex flex-col items-center gap-2 flex-grow">
                    {imageData && (
                      <div className="aspect-square w-full relative">
                        <Image
                          src={imageData.imageUrl}
                          alt={imageData.description}
                          fill
                          className="rounded-lg object-cover"
                          data-ai-hint={imageData.imageHint}
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />
                      </div>
                    )}
                    <p className="font-semibold text-center text-sm mt-1">{bun.name}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
        
        <DialogFooter>
          <Button
            onClick={handleSubmit}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? (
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
