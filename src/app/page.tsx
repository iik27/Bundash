
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import GameCanvas from "@/components/game/game-canvas";
import Header from "@/components/header";
import StartScreen from "@/components/start-screen";
import GameOverScreen from "@/components/game-over-screen";
import { PlayerNameModal } from "@/components/player-name-modal";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Shield } from "lucide-react";

type GameState = "idle" | "naming" | "playing" | "gameover";
const PLAYER_NAME_KEY = "bakerOldPlayerName";

export default function Home() {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [score, setScore] = useState(0);
  const [playerName, setPlayerName] = useState("");
  const { user, loading } = useAuth();

  useEffect(() => {
    const storedName = localStorage.getItem(PLAYER_NAME_KEY);
    if (storedName) {
      setPlayerName(storedName);
    }
  }, []);

  const handlePlayRequest = () => {
    // Jika pemain belum punya nama, tampilkan modal. Jika sudah, langsung main.
    // Ini adalah langkah transisi menuju logika Firestore.
    if (!playerName) {
      setGameState("naming");
    } else {
      setGameState("playing");
      setScore(0);
    }
  };

  const handleNameSet = (name: string) => {
    const newName = name.trim();
    // Jika pengguna memasukkan nama baru, simpan. Jika tidak, gunakan yang sudah ada.
    const finalName = newName || `Pemain-${user?.uid.substring(0, 6) || 'Anonim'}`;
    localStorage.setItem(PLAYER_NAME_KEY, finalName);
    setPlayerName(finalName);
    setGameState("playing");
    setScore(0);
  };
  
  const handleNameCancel = () => {
    // Jika dibatalkan dan belum ada nama, kembali ke awal.
    // Jika sudah ada nama, bisa langsung main.
    if (playerName) {
      setGameState("playing");
      setScore(0);
    } else {
      setGameState("idle");
    }
  };

  const handleGameOver = (finalScore: number) => {
    setScore(finalScore);
    setGameState("gameover");
  };

  const handleRestart = () => {
    // Saat restart, kembali ke layar awal, jangan langsung main.
    setGameState("idle");
  };
  
  if (loading || !user) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-1 container mx-auto p-4 flex flex-col items-center justify-center gap-8">
          <Skeleton className="h-24 w-full max-w-md" />
          <Skeleton className="h-64 w-full max-w-md" />
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <Header />
      <main className="flex-1 container mx-auto p-4 flex flex-col items-center justify-center">
        {gameState === "idle" && (
          <div className="w-full flex items-center justify-center">
            <StartScreen onPlay={handlePlayRequest} />
          </div>
        )}
        {gameState === "naming" && (
          <PlayerNameModal
            initialName={playerName}
            onNameSubmit={handleNameSet}
            onCancel={handleNameCancel}
          />
        )}
        {gameState === "playing" && <GameCanvas onGameOver={handleGameOver} />}
        {gameState === "gameover" && (
          <GameOverScreen 
            score={score} 
            playerName={playerName} 
            onRestart={handleRestart}
          />
        )}
      </main>
      <div className="fixed bottom-4 right-4">
        <Link href="/admin" passHref>
          <Button variant="ghost" size="icon" aria-label="Admin Page">
            <Shield className="w-6 h-6 text-muted-foreground hover:text-primary" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
