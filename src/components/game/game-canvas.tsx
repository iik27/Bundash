"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { BurntBunIcon, MexicanBunIcon, BasketIcon } from "../icons";

interface GameCanvasProps {
  onGameOver: (score: number) => void;
}

const renderToString = (Component: React.FC<any>, props: any) => {
  const { renderToStaticMarkup } = require('react-dom/server');
  return renderToStaticMarkup(<Component {...props} />);
}

const GameCanvas: React.FC<GameCanvasProps> = ({ onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const gameFrameRef = useRef<number>(0);
  
  const playerRef = useRef({ x: 350, y: 530, width: 100, height: 70 });
  const bunsRef = useRef<any[]>([]);
  const gameSpeedRef = useRef(2);
  const bunSpawnRateRef = useRef(100);
  
  const imagesRef = useRef<{ [key: string]: HTMLImageElement }>({});
  const [imagesLoaded, setImagesLoaded] = useState(false);

  const loadImages = useCallback(() => {
    const bunSVG = renderToString(MexicanBunIcon, { width: 50, height: 50 });
    const burntBunSVG = renderToString(BurntBunIcon, { width: 50, height: 50 });
    const basketSVG = renderToString(BasketIcon, { width: 100, height: 70 });
    
    const goodBunImg = new Image();
    goodBunImg.src = `data:image/svg+xml;base64,${btoa(bunSVG)}`;
    
    const burntBunImg = new Image();
    burntBunImg.src = `data:image/svg+xml;base64,${btoa(burntBunSVG)}`;
    
    const basketImg = new Image();
    basketImg.src = `data:image/svg+xml;base64,${btoa(basketSVG)}`;

    imagesRef.current = { goodBun: goodBunImg, burntBun: burntBunImg, basket: basketImg };

    const promises = Object.values(imagesRef.current).map(img => 
      new Promise(resolve => { img.onload = resolve; })
    );

    Promise.all(promises).then(() => {
      setImagesLoaded(true);
    });
  }, []);
  
  useEffect(() => {
    loadImages();
  }, [loadImages]);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Draw Player
    ctx.drawImage(imagesRef.current.basket, playerRef.current.x, playerRef.current.y, playerRef.current.width, playerRef.current.height);

    // Handle Buns
    if (gameFrameRef.current % bunSpawnRateRef.current === 0) {
      bunsRef.current.push({
        x: Math.random() * (canvas.width - 50),
        y: -50,
        width: 50,
        height: 50,
        type: Math.random() < 0.2 ? "burnt" : "good",
      });
    }

    bunsRef.current.forEach((bun, index) => {
      bun.y += gameSpeedRef.current;
      const bunImage = bun.type === 'good' ? imagesRef.current.goodBun : imagesRef.current.burntBun;
      ctx.drawImage(bunImage, bun.x, bun.y, bun.width, bun.height);

      // Collision detection
      if (
        bun.y + bun.height > playerRef.current.y &&
        bun.x < playerRef.current.x + playerRef.current.width &&
        bun.x + bun.width > playerRef.current.x
      ) {
        if (bun.type === "good") {
          setScore(prev => prev + 100);
          bunsRef.current.splice(index, 1);
        } else {
          onGameOver(score);
          return;
        }
      }

      if (bun.y > canvas.height) {
        bunsRef.current.splice(index, 1);
      }
    });

    // Difficulty increase
    if (score > 0 && score % 500 === 0) {
        gameSpeedRef.current += 0.1;
        if(bunSpawnRateRef.current > 30) bunSpawnRateRef.current -= 5;
    }

    // Draw Score
    ctx.fillStyle = "hsl(var(--accent))";
    ctx.font = "bold 30px 'Playfair Display', serif";
    ctx.fillText(`Skor: ${score}`, 20, 40);

    gameFrameRef.current = requestAnimationFrame(gameLoop);
  }, [score, onGameOver]);

  useEffect(() => {
    if (!imagesLoaded) return;
    
    gameFrameRef.current = requestAnimationFrame(gameLoop);

    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      playerRef.current.x = e.clientX - rect.left - playerRef.current.width / 2;
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      playerRef.current.x = e.touches[0].clientX - rect.left - playerRef.current.width / 2;
    };

    const currentCanvas = canvasRef.current;
    currentCanvas?.addEventListener("mousemove", handleMouseMove);
    currentCanvas?.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      cancelAnimationFrame(gameFrameRef.current);
      currentCanvas?.removeEventListener("mousemove", handleMouseMove);
      currentCanvas?.removeEventListener("touchmove", handleTouchMove);
    };
  }, [gameLoop, imagesLoaded]);

  return (
    <div className="w-full max-w-4xl aspect-video bg-secondary/50 rounded-lg shadow-inner border-2 border-primary/20 overflow-hidden">
        <canvas ref={canvasRef} width={800} height={600} className="w-full h-full" />
    </div>
  );
};

export default GameCanvas;
