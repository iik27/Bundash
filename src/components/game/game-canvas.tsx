
"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import ReactDOMServer from "react-dom/server";
import { zzfx } from "@/lib/zzfx";
import {
  BasketIcon,
  BurntBunIcon,
  ClockIcon,
  FrenzyIcon,
  MagnetIcon,
  MexicanBunIcon,
  ScoreMultiplierIcon,
  StaleBunIcon,
  BasketEnlargerIcon,
  ConfusionBombIcon
} from "../icons";

interface GameCanvasProps {
  onGameOver: (score: number) => void;
}

// Game settings
const GAME_DURATION_MS = 60000; // 60 seconds in milliseconds
const CANVAS_WIDTH = 450;
const CANVAS_HEIGHT = 800;
const BASKET_BASE_WIDTH = 110;
const BASKET_HEIGHT = 77;
const BASKET_ENLARGED_WIDTH = 165;


const GameCanvas: React.FC<GameCanvasProps> = ({ onGameOver }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationFrameId = useRef<number>(0);
  const lastFrameTimeRef = useRef<number>(0);
  const gameStartTimeRef = useRef<number>(0);

  // --- Game State Refs ---
  // We use refs for all game state to avoid re-renders during the game loop.
  const playerRef = useRef({ x: (CANVAS_WIDTH / 2) - (BASKET_BASE_WIDTH / 2), y: CANVAS_HEIGHT - 100, width: BASKET_BASE_WIDTH, height: BASKET_HEIGHT });
  const itemsRef = useRef<any[]>([]);
  const scoreRef = useRef(0);
  const timeLeftRef = useRef(GAME_DURATION_MS);
  const activePowerUpsRef = useRef<{ [key: string]: number }>({});
  const gameSpeedRef = useRef(2);
  const spawnRateRef = useRef(50); // Lower is faster
  const gameFrameRef = useRef(0);
  
  // --- Control Refs ---
  const gameOverCalledRef = useRef(false);
  const imagesRef = useRef<{ [key: string]: HTMLImageElement }>({});
  
  // Single state to manage loading
  const [imagesLoaded, setImagesLoaded] = useState(false);

  // --- Sound Effects (ZzFX) ---
  const playCatch = () => zzfx(...[1,,925,.04,.03,.02,1,.3,5.7,,-99,.01,.01,,,,.08]); // Short, clear "bloop"
  const playPowerUp = () => zzfx(...[1.1,,720,.01,.2,.5,1,1.5,,,,,,.1,,.4,.14]); // Cheerful, sparkling arpeggio
  const playPowerDown = () => zzfx(...[1.1,,160,.03,.2,.3,4,.9,-9,-9.1,,,,.2,.02,,.5,.08]); // Downward slide
  const playHurt = () => zzfx(...[1.2,,220,.01,,.1,3,2,-5,,,,,,,,.01]); // Short buzz/hit

  // --- Image Loading ---
  const loadImages = useCallback(() => {
    const iconComponents: { [key: string]: React.ReactElement } = {
        goodBun: <MexicanBunIcon />,
        burntBun: <BurntBunIcon />,
        staleBun: <StaleBunIcon />,
        basket: <BasketIcon />,
        time: <ClockIcon />,
        magnet: <MagnetIcon />,
        multiplier: <ScoreMultiplierIcon />,
        frenzy: <FrenzyIcon />,
        basketEnlarger: <BasketEnlargerIcon />,
        confusionBomb: <ConfusionBombIcon />,
    };

    const loadedImages: { [key: string]: HTMLImageElement } = {};
    const promises = Object.entries(iconComponents).map(([key, component]) => {
      return new Promise<void>(resolve => {
        const svgString = ReactDOMServer.renderToStaticMarkup(component);
        const img = new Image();
        // Use btoa for browser environments to encode the SVG string
        img.src = `data:image/svg+xml;base64,${btoa(svgString)}`;
        img.onload = () => {
          loadedImages[key] = img;
          resolve();
        };
        img.onerror = () => {
            console.error(`Failed to load image: ${key}`);
            resolve();
        }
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
  
  // --- Main Game Loop ---
  const gameLoop = useCallback((timestamp: number) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!ctx || !canvas || gameOverCalledRef.current || !imagesRef.current.basket) return;

    if (lastFrameTimeRef.current === 0) {
        lastFrameTimeRef.current = timestamp;
    }
    
    // --- Update Time and Check for Game Over ---
    if (gameStartTimeRef.current === 0) { // Initialize game start time on the first frame
        gameStartTimeRef.current = timestamp;
    }
    const elapsedTime = timestamp - gameStartTimeRef.current;
    timeLeftRef.current = GAME_DURATION_MS - elapsedTime;


    if (timeLeftRef.current <= 0) {
        timeLeftRef.current = 0;
        if (!gameOverCalledRef.current) {
            gameOverCalledRef.current = true;
            onGameOver(scoreRef.current);
            cancelAnimationFrame(animationFrameId.current);
        }
        return; // Stop the loop
    }
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // --- Power-up Status & Game Speed ---
    const isMagnetActive = (activePowerUpsRef.current.magnet ?? 0) > timestamp;
    const isFrenzyActive = (activePowerUpsRef.current.frenzy ?? 0) > timestamp;
    const isSlowActive = (activePowerUpsRef.current.slow ?? 0) > timestamp;
    const isEnlargedActive = (activePowerUpsRef.current.enlarged ?? 0) > timestamp;
    const isConfusedActive = (activePowerUpsRef.current.confused ?? 0) > timestamp;
    const scoreMultiplier = (activePowerUpsRef.current.multiplier ?? 0) > timestamp ? 2 : 1;
    
    playerRef.current.width = isEnlargedActive ? BASKET_ENLARGED_WIDTH : BASKET_BASE_WIDTH;

    // --- Progressive Difficulty & Power-up Effects on Speed ---
    if (isSlowActive) {
        gameSpeedRef.current = 1; // Slow effect
    } else {
        gameSpeedRef.current = 2 + Math.floor(scoreRef.current / 25) * 0.5;
    }
    spawnRateRef.current = Math.max(20, 50 - Math.floor(scoreRef.current / 20) * 2);

    // --- Draw Player ---
    ctx.drawImage(imagesRef.current.basket, playerRef.current.x, playerRef.current.y, playerRef.current.width, playerRef.current.height);
    if (isMagnetActive) {
      ctx.fillStyle = "rgba(0, 150, 255, 0.2)";
      ctx.beginPath();
      ctx.arc(playerRef.current.x + playerRef.current.width / 2, playerRef.current.y + playerRef.current.height / 2, 150, 0, Math.PI * 2);
      ctx.fill();
    }
    if (isFrenzyActive) {
        ctx.fillStyle = "rgba(255, 215, 0, 0.2)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    if (isConfusedActive) {
        ctx.fillStyle = "rgba(128, 0, 128, 0.15)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }


    // --- Spawn items ---
    if (isFrenzyActive) {
        // High spawn rate for good buns during frenzy
        if (gameFrameRef.current % 5 === 0) {
            itemsRef.current.push({
                x: Math.random() * (canvas.width - 50),
                y: -50,
                width: 50,
                height: 50,
                type: 'goodBun',
              });
        }
    } else if (gameFrameRef.current % Math.floor(spawnRateRef.current) === 0) {
      let itemType = 'goodBun';
      const rand = Math.random();
      // Adjust chances to make space for new items
      const burntBunChance = 0.15 + Math.min(0.1, scoreRef.current / 1000); 
      const staleBunChance = burntBunChance + 0.10; 
      const confusionBombChance = staleBunChance + 0.04;
      const frenzyChance = confusionBombChance + 0.02;
      const timeChance = frenzyChance + 0.03;
      const magnetChance = timeChance + 0.03;
      const multiplierChance = magnetChance + 0.02;
      const basketEnlargerChance = multiplierChance + 0.03;

      if (rand < burntBunChance) itemType = 'burntBun';
      else if (rand < staleBunChance) itemType = 'staleBun';
      else if (rand < confusionBombChance) itemType = 'confusionBomb';
      else if (rand < frenzyChance) itemType = 'frenzy'; 
      else if (rand < timeChance) itemType = 'time';
      else if (rand < magnetChance) itemType = 'magnet';
      else if (rand < multiplierChance) itemType = 'multiplier';
      else if (rand < basketEnlargerChance) itemType = 'basketEnlarger';

      const itemWidth = ['goodBun', 'burntBun', 'staleBun'].includes(itemType) ? 50 : 40;
      const itemHeight = ['goodBun', 'burntBun', 'staleBun'].includes(itemType) ? 50 : 40;
      
      itemsRef.current.push({
        x: Math.random() * (canvas.width - itemWidth),
        y: -itemHeight,
        width: itemWidth,
        height: itemHeight,
        type: itemType,
      });
    }
    
    // --- Update and Draw Items ---
    itemsRef.current = itemsRef.current.filter(item => {
      // --- Magnet logic (runs for ALL items if magnet is active) ---
      if (isMagnetActive) {
        let pullFactor = 3; // Attract by default (for good buns and power-ups)
        if (['burntBun', 'staleBun', 'confusionBomb'].includes(item.type)) {
            pullFactor = -3; // Repel bad items
        }

        const dx = (playerRef.current.x + playerRef.current.width / 2) - (item.x + item.width / 2);
        const dy = (playerRef.current.y + playerRef.current.height / 2) - (item.y + item.height / 2);
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 150 && distance > 1) { // Apply force only within magnet radius
          item.x += (dx / distance) * pullFactor;
          item.y += (dy / distance) * pullFactor;
        }
      }
      
      // --- Fall Speed ---
      item.y += gameSpeedRef.current;
      
      const itemImage = imagesRef.current[item.type];
      if (itemImage) {
        ctx.drawImage(itemImage, item.x, item.y, item.width, item.height);
      }

      // Collision detection
      if (
        item.y + item.height >= playerRef.current.y &&
        item.y < playerRef.current.y + playerRef.current.height &&
        item.x + item.width > playerRef.current.x &&
        item.x < playerRef.current.x + playerRef.current.width
      ) {
          switch (item.type) {
            case "goodBun":
              scoreRef.current += isFrenzyActive ? 1 : (1 * scoreMultiplier);
              playCatch();
              break;
            case "burntBun":
              scoreRef.current = Math.max(0, scoreRef.current - 1);
              playHurt();
              break;
            case "staleBun":
                if (activePowerUpsRef.current.slow > timestamp) {
                    activePowerUpsRef.current.slow += 4000;
                } else {
                    activePowerUpsRef.current.slow = timestamp + 4000;
                }
                playPowerDown();
                break;
            case "time":
              gameStartTimeRef.current += 10000; // Effectively adds 10 seconds
              playPowerUp();
              break;
            case "magnet":
              if (activePowerUpsRef.current.magnet > timestamp) {
                activePowerUpsRef.current.magnet += 10000;
              } else {
                activePowerUpsRef.current.magnet = timestamp + 10000;
              }
              playPowerUp();
              break;
            case "multiplier":
              if (activePowerUpsRef.current.multiplier > timestamp) {
                activePowerUpsRef.current.multiplier += 8000;
              } else {
                activePowerUpsRef.current.multiplier = timestamp + 8000;
              }
              playPowerUp();
              break;
            case "frenzy":
              if (activePowerUpsRef.current.frenzy > timestamp) {
                activePowerUpsRef.current.frenzy += 7000;
              } else {
                activePowerUpsRef.current.frenzy = timestamp + 7000;
              }
              playPowerUp();
              break;
            case "basketEnlarger":
                if (activePowerUpsRef.current.enlarged > timestamp) {
                    activePowerUpsRef.current.enlarged += 10000;
                } else {
                    activePowerUpsRef.current.enlarged = timestamp + 10000;
                }
                playPowerUp();
                break;
            case "confusionBomb":
                if (activePowerUpsRef.current.confused > timestamp) {
                    activePowerUpsRef.current.confused += 5000;
                } else {
                    activePowerUpsRef.current.confused = timestamp + 5000;
                }
                playPowerDown();
                break;
          }
          return false; // Remove item
      }

      return item.y <= canvas.height; // Keep item if it's on screen
    });

    // --- Draw Final Countdown ---
    if (timeLeftRef.current <= 5000 && timeLeftRef.current > 0) {
        const secondsLeft = Math.ceil(timeLeftRef.current / 1000);
        ctx.fillStyle = "rgba(255, 0, 0, 0.4)";
        ctx.font = "bold 250px 'Comic Neue', cursive";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(secondsLeft.toString(), canvas.width / 2, canvas.height / 2);
    }

    // --- Draw UI ---
    ctx.fillStyle = "hsl(var(--accent))";
    ctx.font = "bold 30px 'Comic Neue', cursive";
    ctx.textAlign = "left";
    ctx.fillText(`Skor: ${scoreRef.current}`, 20, 40);
    
    ctx.textAlign = "right";
    ctx.fillText(`Waktu: ${Math.ceil(timeLeftRef.current / 1000)}`, canvas.width - 20, 40);
    
    let powerUpYOffset = 80;
    ctx.font = "bold 18px 'Comic Neue', cursive";
    ctx.textAlign = "left";
    
    if (isConfusedActive) {
        ctx.fillStyle = "rgba(128, 0, 128, 0.9)";
        ctx.fillText(`Kontrol Terbalik!: ${Math.ceil((activePowerUpsRef.current.confused - timestamp)/1000)}s`, 20, powerUpYOffset);
        powerUpYOffset += 25;
    }
    if (isEnlargedActive) {
        ctx.fillStyle = "rgba(60, 179, 113, 0.9)";
        ctx.fillText(`Keranjang Super: ${Math.ceil((activePowerUpsRef.current.enlarged - timestamp)/1000)}s`, 20, powerUpYOffset);
        powerUpYOffset += 25;
    }
    if (isFrenzyActive) {
        ctx.fillStyle = "rgba(255, 165, 0, 0.9)";
        ctx.fillText(`Hujan Roti!: ${Math.ceil((activePowerUpsRef.current.frenzy - timestamp)/1000)}s`, 20, powerUpYOffset);
        powerUpYOffset += 25;
    }
    if (isMagnetActive) {
        ctx.fillStyle = "rgba(0, 150, 255, 0.9)";
        ctx.fillText(`Magnet: ${Math.ceil((activePowerUpsRef.current.magnet - timestamp)/1000)}s`, 20, powerUpYOffset);
        powerUpYOffset += 25;
    }
    if (activePowerUpsRef.current.multiplier > timestamp) {
        ctx.fillStyle = "rgba(255, 190, 0, 0.9)";
        ctx.fillText(`Skor Ganda: ${Math.ceil((activePowerUpsRef.current.multiplier - timestamp)/1000)}s`, 20, powerUpYOffset);
        powerUpYOffset += 25;
    }
    if (isSlowActive) {
        ctx.fillStyle = "rgba(128, 128, 128, 0.9)";
        ctx.fillText(`Lambat!: ${Math.ceil((activePowerUpsRef.current.slow - timestamp)/1000)}s`, 20, powerUpYOffset);
    }

    gameFrameRef.current++;
    animationFrameId.current = requestAnimationFrame(gameLoop);
  }, [onGameOver]);

  // --- Effect to start and stop the game loop ---
  useEffect(() => {
    if (!imagesLoaded) return;
    
    // Reset game state
    gameOverCalledRef.current = false;
    itemsRef.current = [];
    scoreRef.current = 0;
    activePowerUpsRef.current = {};
    gameStartTimeRef.current = 0; // Reset start time
    lastFrameTimeRef.current = 0;
    
    animationFrameId.current = requestAnimationFrame(gameLoop);

    const handleMouseMove = (e: MouseEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      let newX = e.clientX - rect.left - playerRef.current.width / 2;

      const isConfused = (activePowerUpsRef.current.confused ?? 0) > performance.now();
      if(isConfused) {
        const mouseX = e.clientX - rect.left;
        const invertedMouseX = CANVAS_WIDTH - mouseX;
        newX = invertedMouseX - playerRef.current.width / 2;
      }
      
      playerRef.current.x = Math.max(0, Math.min(newX, CANVAS_WIDTH - playerRef.current.width));
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      let newX = e.touches[0].clientX - rect.left - playerRef.current.width / 2;

      const isConfused = (activePowerUpsRef.current.confused ?? 0) > performance.now();
      if(isConfused) {
        const touchX = e.touches[0].clientX - rect.left;
        const invertedTouchX = CANVAS_WIDTH - touchX;
        newX = invertedTouchX - playerRef.current.width / 2;
      }

      playerRef.current.x = Math.max(0, Math.min(newX, CANVAS_WIDTH - playerRef.current.width));
    };

    const currentCanvas = canvasRef.current;
    currentCanvas?.addEventListener("mousemove", handleMouseMove);
    currentCanvas?.addEventListener("touchmove", handleTouchMove, { passive: false });

    return () => {
      cancelAnimationFrame(animationFrameId.current);
      currentCanvas?.removeEventListener("mousemove", handleMouseMove);
      currentCanvas?.removeEventListener("touchmove", handleTouchMove);
    };
  }, [imagesLoaded, gameLoop]);

  return (
    <div className="w-full max-w-sm h-full bg-card rounded-lg shadow-inner border-2 border-primary/20 overflow-hidden cursor-none">
      {imagesLoaded ? (
        <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} className="w-full h-full" />
      ) : (
        <div className="w-full h-full flex items-center justify-center">
            <p className="font-headline text-2xl text-accent font-bold">Memuat Permainan...</p>
        </div>
      )}
    </div>
  );
};

export default GameCanvas;

    