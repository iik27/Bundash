
"use client";

import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { MexicanBunIcon } from "./icons";
import placeholderImage from "@/lib/placeholder-images.json";
import SafeImage from "./safe-image";

export default function StartScreen({ onPlay }: { onPlay: () => void }) {
  const bunImage = placeholderImage.placeholderImages.find(p => p.id === "hero-bun");

  return (
    <Card className="w-full max-w-md text-center shadow-lg animate-in fade-in zoom-in-95">
      <CardHeader className="items-center">
        <MexicanBunIcon className="w-20 h-20 text-primary" />
        <CardTitle className="font-headline text-4xl pt-2">
          Baker Old: Bun Dash!
        </CardTitle>
        <CardDescription className="text-base">
          Inovasi yang baru dan bantu kami mencapainya.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        {bunImage && (
            <div className="w-[200px] h-[200px] relative">
              <SafeImage
                  src={bunImage.imageUrl}
                  alt={bunImage.description}
                  width={200}
                  height={200}
                  className="rounded-full object-cover border-4 border-secondary"
                  priority
              />
            </div>
        )}
        <p className="text-muted-foreground max-w-sm">
          Tangkap semua roti Baker Old yang lezat dan hindari roti yang gosong! Bantu kami memilih inovasi rasa terbaru dan sebarkan peringkat permainanmu.
        </p>
        <Button onClick={onPlay} size="lg" className="font-bold text-lg animate-pulse">
          Main Sekarang
        </Button>
      </CardContent>
    </Card>
  );
}
