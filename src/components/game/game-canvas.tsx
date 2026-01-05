
"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { BurntBunIcon, MexicanBunIcon, BasketIcon, ClockIcon, MagnetIcon, ScoreMultiplierIcon } from "../icons";

interface GameCanvasProps {
  onGameOver: (score: number) => void;
}

const renderToString = (Component: React.FC<any>, props: any = {}) => {
  const { renderToStaticMarkup } = require('react-dom/server');
  return renderToStaticMarkup(<Component {...props} />);
}

// Game settings
const GAME_DURATION = 60; // seconds
const CANVAS_WIDTH = 450;
const CANVAS_HEIGHT = 800;

// New constants for basket size
const BASKET_WIDTH = 110; // Increased by 10% from 100
const BASKET_HEIGHT = 77; // Increased by 10% from 70

const GameCanvas: React.FC<GameCanvasProps> = ({ onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(GAME_DURATION);
  const gameFrameRef = useRef<number>(0);
  const animationFrameId = useRef<number>(0);
  const gameOverCalledRef = useRef(false);

  const playerRef = useRef({ x: (CANVAS_WIDTH / 2) - (BASKET_WIDTH / 2), y: CANVAS_HEIGHT - 100, width: BASKET_WIDTH, height: BASKET_HEIGHT });
  const itemsRef = useRef<any[]>([]);
  const gameSpeedRef = useRef(2);
  const spawnRateRef = useRef(50);
  const scoreRef = useRef(score);
  const timeLeftRef = useRef(timeLeft);


  // Power-up states
  const [activePowerUps, setActivePowerUps] = useState<{ [key: string]: number }>({});
  const activePowerUpsRef = useRef(activePowerUps);
  
  const imagesRef = useRef<{ [key: string]: HTMLImageElement }>({});
  const [imagesLoaded, setImagesLoaded] = useState(false);
  
  useEffect(() => {
    scoreRef.current = score;
  }, [score]);
  
  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    activePowerUpsRef.current = activePowerUps;
  }, [activePowerUps]);

  const loadImages = useCallback(() => {
    const imagesToLoad = {
      goodBun: renderToString(MexicanBunIcon, { width: 50, height: 50 }),
      burntBun: renderToString(BurntBunIcon, { width: 50, height: 50 }),
      basket: renderToString(BasketIcon, { width: BASKET_WIDTH, height: BASKET_HEIGHT }),
      time: renderToString(ClockIcon, { width: 40, height: 40 }),
      magnet: renderToString(MagnetIcon, { width: 40, height: 40 }),
      multiplier: renderToString(ScoreMultiplierIcon, { width: 40, height: 40 }),
    };

    const loadedImages: { [key: string]: HTMLImageElement } = {};
    const promises = Object.entries(imagesToLoad).map(([key, svg]) => {
      return new Promise<void>(resolve => {
        const img = new Image();
        img.src = `data:image/svg+xml;base64,${btoa(svg)}`;
        img.onload = () => {
          loadedImages[key] = img;
          resolve();
        };
      });
    });

    Promise.all(promises).then(() => {
      imagesRef.current = loadedImages;
      setImagesLoaded(true);
    });
  }, []);
  
  useEffect(() => {
    loadImages();
  }, [loadImages]);
  
  // Game Timer
  useEffect(() => {
    if (!imagesLoaded) return;
    
    if (timeLeftRef.current <= 0 && !gameOverCalledRef.current) {
        gameOverCalledRef.current = true;
        onGameOver(scoreRef.current);
        return;
    }

    const timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [imagesLoaded, onGameOver]);

  // Power-up timers
  useEffect(() => {
    const powerUpTimer = setInterval(() => {
      setActivePowerUps(prev => {
        const newActivePowerUps = { ...prev };
        let changed = false;
        Object.keys(newActivePowerUps).forEach(key => {
          if (newActivePowerUps[key] > 0) {
            newActivePowerUps[key] -= 1;
            changed = true;
          }
        });
        return changed ? newActivePowerUps : prev;
      });
    }, 1000);
    return () => clearInterval(powerUpTimer);
  }, []);

  const gameLoop = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas || timeLeftRef.current <= 0) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- Progressive Difficulty ---
    // Increase game speed based on score.
    gameSpeedRef.current = 2 + Math.floor(scoreRef.current / 25) * 0.5;
    // Increase spawn rate based on score.
    spawnRateRef.current = Math.max(20, 50 - Math.floor(scoreRef.current / 20) * 2);

    const isMagnetActive = (activePowerUpsRef.current.magnet ?? 0) > 0;
    const scoreMultiplier = (activePowerUpsRef.current.multiplier ?? 0) > 0 ? 2 : 1;

    // Draw Player
    ctx.drawImage(imagesRef.current.basket, playerRef.current.x, playerRef.current.y, playerRef.current.width, playerRef.current.height);
    if (isMagnetActive) {
      ctx.fillStyle = "rgba(0, 150, 255, 0.2)";
      ctx.beginPath();
      ctx.arc(playerRef.current.x + playerRef.current.width / 2, playerRef.current.y + playerRef.current.height / 2, 150, 0, Math.PI * 2);
      ctx.fill();
    }

    // Spawn items
    if (gameFrameRef.current % Math.floor(spawnRateRef.current) === 0) {
      let itemType = 'goodBun';
      const rand = Math.random();
      // Increase burnt bun chance with score
      const burntBunChance = 0.15 + Math.min(0.1, scoreRef.current / 1000); 

      if (rand < burntBunChance) itemType = 'burntBun';
      else if (rand < burntBunChance + 0.03) itemType = 'time';
      else if (rand < burntBunChance + 0.06) itemType = 'magnet';
      else if (rand < burntBunChance + 0.08) itemType = 'multiplier';

      const itemWidth = itemType === 'goodBun' || itemType === 'burntBun' ? 50 : 40;
      const itemHeight = itemType === 'goodBun' || itemType === 'burntBun' ? 50 : 40;
      
      itemsRef.current.push({
        x: Math.random() * (canvas.width - itemWidth),
        y: -itemHeight,
        width: itemWidth,
        height: itemHeight,
        type: itemType,
      });
    }

    itemsRef.current.forEach((item, index) => {
        // Magnet logic
        if (isMagnetActive) {
            const dx = (playerRef.current.x + playerRef.current.width / 2) - (item.x + item.width / 2);
            const dy = (playerRef.current.y + playerRef.current.height / 2) - (item.y + item.height / 2);
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 150) { // Magnet radius
                if (item.type === 'goodBun' || item.type === 'time' || item.type === 'multiplier' || item.type === 'magnet') {
                    // Attract good items
                    item.x += dx / 20;
                    item.y += dy / 20;
                } else if (item.type === 'burntBun') {
                    // Repel burnt buns
                    item.x -= dx / 20;
                    item.y -= dy / 20;
                }
            } else {
                 item.y += gameSpeedRef.current;
            }
        } else {
            item.y += gameSpeedRef.current;
        }
      
      const itemImage = imagesRef.current[item.type];
      if (itemImage) {
        ctx.drawImage(itemImage, item.x, item.y, item.width, item.height);
      }

      // Collision detection
      if (
        item.y + item.height >= playerRef.current.y &&
        item.y < playerRef.current.y + 20 && // Top of item is above the basket's bottom part
        item.x + item.width > playerRef.current.x &&
        item.x < playerRef.current.x + playerRef.current.width
      ) {
          switch (item.type) {
            case "goodBun":
              setScore(prev => prev + (1 * scoreMultiplier));
              break;
            case "burntBun":
              setScore(prev => Math.max(0, prev - 1));
              break;
            case "time":
              setTimeLeft(prev => prev + 5);
              break;
            case "magnet":
              setActivePowerUps(prev => ({ ...prev, magnet: 5 }));
              break;
            case "multiplier":
              setActivePowerUps(prev => ({ ...prev, multiplier: 8 }));
              break;
          }
          itemsRef.current.splice(index, 1);
      }

      // Remove items that are off-screen
      if (item.y > canvas.height) {
        itemsRef.current.splice(index, 1);
      }
    });

    // Draw Score and Time
    ctx.fillStyle = "hsl(var(--accent))";
    ctx.font = "bold 30px 'Playfair Display', serif";
    ctx.fillText(`Skor: ${scoreRef.current}`, 20, 40);
    ctx.textAlign = "right";
    ctx.fillText(`Waktu: ${timeLeftRef.current}`, canvas.width - 20, 40);
    ctx.textAlign = "left";

    // Draw active power-ups
    let powerUpYOffset = 80;
    ctx.font = "bold 18px 'PT Sans', sans-serif";
    if ((activePowerUpsRef.current.magnet ?? 0) > 0) {
        ctx.fillStyle = "rgba(0, 150, 255, 0.8)";
        ctx.fillText(`Magnet: ${activePowerUpsRef.current.magnet}s`, 20, powerUpYOffset);
        powerUpYOffset += 25;
    }
    if ((activePowerUpsRef.current.multiplier ?? 0) > 0) {
        ctx.fillStyle = "rgba(255, 190, 0, 0.9)";
        ctx.fillText(`Skor Ganda: ${activePowerUpsRef.current.multiplier}s`, 20, powerUpYOffset);
    }


    gameFrameRef.current++;
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [onGameOver]);

  useEffect(() => {
    if (!imagesLoaded) return;
    
    // Reset game state when starting
    gameOverCalledRef.current = false;
    itemsRef.current = [];
    setScore(0);
    setTimeLeft(GAME_DURATION);
    setActivePowerUps({});

    animationFrameId.current = requestAnimationFrame(gameLoop);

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
      cancelAnimationFrame(animationFrameId.current);
      currentCanvas?.removeEventListener("mousemove", handleMouseMove);
      currentCanvas?.removeEventListener("touchmove", handleTouchMove);
    };
  }, [gameLoop, imagesLoaded]);

  return (
    <div className="w-full max-w-sm h-[80svh] bg-secondary/50 rounded-lg shadow-inner border-2 border-primary/20 overflow-hidden">
        <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="w-full h-full" />
    </div>
  );
};

export default GameCanvas;

    

    