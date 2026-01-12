
"use client";

import { useState, useEffect, useCallback } from "react";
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
import { upsertScore, upsertPlayerName } from "@/lib/local-storage";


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

  const handlePlay = useCallback(() => {
    setGameState("playing");
    setScore(0);
  }, []);

  const handlePlayRequest = useCallback(() => {
    if (!playerName) {
      setGameState("naming");
    } else {
      handlePlay();
    }
  }, [playerName, handlePlay]);

  const handleNameSet = useCallback((name: string) => {
    const newName = name.trim();
    const finalName = newName || `Pemain Anonim`;
    localStorage.setItem(PLAYER_NAME_KEY, finalName);
    setPlayerName(finalName);
    // If user already exists, update their name in the DB as well
    if (user) {
        upsertPlayerName(user.uid, finalName);
    }
    handlePlay();
  }, [handlePlay, user]);
  
  const handleNameCancel = useCallback(() => {
    if (!playerName) {
        const finalName = `Pemain Anonim`;
        localStorage.setItem(PLAYER_NAME_KEY, finalName);
        setPlayerName(finalName);
    }
    handlePlay();
  }, [playerName, handlePlay]);

  const handleGameOver = useCallback((finalScore: number) => {
    setScore(finalScore);
    setGameState("gameover");
    // Automatically save score to prevent manipulation
    if (user) {
      upsertScore(user.uid, playerName, finalScore);
    }
  }, [user, playerName]);

  const handleRestart = useCallback(() => {
    handlePlay();
  }, [handlePlay]);
  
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
      <main className="flex-1 container mx-auto p-4 flex flex-col items-center">
        {gameState === "idle" && (
          <div className="w-full flex items-center justify-center flex-1">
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
          <div className="w-full flex items-center justify-center flex-1">
            <GameOverScreen 
              score={score} 
              playerName={playerName} 
              onRestart={handleRestart}
            />
          </div>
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

    
