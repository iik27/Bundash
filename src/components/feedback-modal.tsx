
"use client";

import { useState, useCallback } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { addFeedbackToLocalStorage } from "@/lib/local-storage";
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
import SafeImage from "./safe-image";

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
    
    // This modal is now only for feedback. Score is saved automatically on game over.
    if (!selectedBun) {
        toast({
            title: "Umpan Balik Opsional",
            description: "Anda dapat menutup jendela ini jika tidak ingin memberi umpan balik.",
        });
        onSubmitted(); // Close the modal
        return;
    }
    
    setIsLoading(true);

    try {
      addFeedbackToLocalStorage(user.uid, playerName, selectedBun);
      
      toast({
        title: "Terima Kasih!",
        description: `Umpan balik untuk ${selectedBun} telah diterima.`,
      });

      onSubmitted();

    } catch (error) {
      console.error("Failed to save feedback to localStorage", error);
      toast({
        title: "Gagal Mengirim Umpan Balik",
        description: "Terjadi kesalahan saat menyimpan data.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [user, playerName, selectedBun, onSubmitted, toast]);
  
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
          <DialogTitle className="font-headline text-3xl">Beri Umpan Balik</DialogTitle>
          <DialogDescription>
            Bantu kami berinovasi! Pilih rasa favorit Anda (opsional). Skor Anda sudah disimpan.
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
                        <SafeImage
                          src={imageData.imageUrl}
                          alt={imageData.description}
                          fill
                          className="rounded-lg object-cover"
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
              selectedBun ? "Kirim Umpan Balik" : "Tutup"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
