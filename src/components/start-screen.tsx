"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { MexicanBunIcon } from "./icons";
import placeholderImage from "@/lib/placeholder-images.json";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export default function StartScreen({ onPlay }: { onPlay: (name: string) => void }) {
  const [name, setName] = useState("");
  const bunImage = placeholderImage.placeholderImages.find(p => p.id === "hero-bun");

  const handlePlayClick = () => {
    if (name.trim()) {
      onPlay(name.trim());
    }
  };

  return (
    <Card className="w-full max-w-md text-center shadow-lg animate-in fade-in zoom-in-95">
      <CardHeader className="items-center">
        <MexicanBunIcon className="w-20 h-20 text-primary" />
        <CardTitle className="font-headline text-4xl pt-2">
          Selamat Datang di Kejar Roti!
        </CardTitle>
        <CardDescription className="text-base">
          Kampanye inovasi yang baru dipanggang.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-6">
        {bunImage && (
            <Image
                src={bunImage.imageUrl}
                alt={bunImage.description}
                width={200}
                height={200}
                className="rounded-full object-cover border-4 border-secondary"
                data-ai-hint={bunImage.imageHint}
                priority
            />
        )}
        <p className="text-muted-foreground max-w-sm">
          Tangkap roti Meksiko yang lezat dan hindari yang gosong! Bantu kami memilih rasa favorit baru dan naiki papan peringkat.
        </p>
        <div className="w-full max-w-sm space-y-2 text-left">
          <Label htmlFor="playerName">Masukkan Nama Anda</Label>
          <Input 
            id="playerName"
            type="text"
            placeholder="Nama Pemain"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={20}
          />
        </div>
        <Button onClick={handlePlayClick} disabled={!name.trim()} size="lg" className="font-bold text-lg animate-pulse disabled:animate-none">
          Main Sekarang
        </Button>
      </CardContent>
    </Card>
  );
}
