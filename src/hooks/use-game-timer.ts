"use client";

import { useState, useEffect, useRef, useCallback } from 'react';

export const useGameTimer = (duration: number, onTimeout: () => void) => {
  const [timeLeft, setTimeLeft] = useState(duration);
  const callbackRef = useRef(onTimeout);

  useEffect(() => {
    callbackRef.current = onTimeout;
  }, [onTimeout]);

  useEffect(() => {
    if (timeLeft <= 0) {
      callbackRef.current();
      return;
    }

    const timerId = setInterval(() => {
      setTimeLeft(prevTime => prevTime - 1);
    }, 1000);

    return () => clearInterval(timerId);
  }, [timeLeft]);

  const resetTimer = useCallback(() => {
    setTimeLeft(duration);
  }, [duration]);

  return { timeLeft, resetTimer };
};
