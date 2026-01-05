"use client";

import { useState } from "react";
import GameCanvas from "@/components/game/game-canvas";
import Header from "@/components/header";
import Leaderboard from "@/components/leaderboard";
import StartScreen from "@/components/start-screen";
import GameOverScreen from "@/components/game-over-screen";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";

type GameState = "idle" | "playing" | "gameover";

export default function Home() {
  const [gameState, setGameState] = useState<GameState>("idle");
  const [score, setScore] = useState(0);
  const { user, loading } = useAuth();

  const handlePlay = () => {
    setGameState("playing");
    setScore(0);
  };

  const handleGameOver = (finalScore: number) => {
    setScore(finalScore);
    setGameState("gameover");
  };

  const handleRestart = () => {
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
          <div className="w-full flex flex-col lg:flex-row gap-8 items-center justify-center lg:items-start">
            <StartScreen onPlay={handlePlay} />
            <Leaderboard />
          </div>
        )}
        {gameState === "playing" && <GameCanvas onGameOver={handleGameOver} />}
        {gameState === "gameover" && (
          <GameOverScreen score={score} onRestart={handleRestart} />
        )}
      </main>
    </div>
  );
}
