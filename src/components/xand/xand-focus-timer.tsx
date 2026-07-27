'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TimerMode {
  label: string;
  minutes: number;
}

const MODES: TimerMode[] = [
  { label: 'Foco', minutes: 25 },
  { label: 'Descanso Curto', minutes: 5 },
  { label: 'Descanso Longo', minutes: 15 },
];

const RADIUS = 65;
const STROKE_WIDTH = 6;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function XandFocusTimer() {
  const [modeIndex, setModeIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(MODES[0].minutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [tickKey, setTickKey] = useState(0);

  const totalTime = MODES[modeIndex].minutes * 60;
  const progress = totalTime > 0 ? (totalTime - timeLeft) / totalTime : 0;
  const strokeDashoffset = CIRCUMFERENCE * (1 - progress);

  // Countdown tick: schedules the next second
  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const id = setTimeout(() => {
      if (timeLeft <= 1) {
        setIsRunning(false);
        setIsFinished(true);
        // Auto-dismiss "Tempo esgotado!" after 3 seconds
        setTimeout(() => setIsFinished(false), 3000);
      } else {
        setTimeLeft(timeLeft - 1);
        setTickKey((k) => k + 1);
      }
    }, 1000);

    return () => clearTimeout(id);
  }, [isRunning, timeLeft]);

  const toggleTimer = useCallback(() => {
    if (isFinished) {
      setIsRunning(false);
      setIsFinished(false);
      setTimeLeft(totalTime);
      return;
    }
    setIsRunning((prev) => !prev);
  }, [isFinished, totalTime]);

  const resetTimer = useCallback(() => {
    setIsRunning(false);
    setIsFinished(false);
    setTimeLeft(totalTime);
  }, [totalTime]);

  const switchMode = useCallback((index: number) => {
    setIsRunning(false);
    setIsFinished(false);
    setModeIndex(index);
    setTimeLeft(MODES[index].minutes * 60);
  }, []);

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Mode selector */}
      <div className="flex gap-1 rounded-lg bg-muted p-0.5">
        {MODES.map((mode, i) => (
          <button
            key={mode.label}
            onClick={() => switchMode(i)}
            className={cn(
              'rounded-md px-2.5 py-1 text-xs font-medium transition-colors',
              modeIndex === i
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            {mode.label}
          </button>
        ))}
      </div>

      {/* Timer ring */}
      <div className="relative">
        <svg
          width={160}
          height={160}
          viewBox={`0 0 ${2 * RADIUS + 2 * STROKE_WIDTH} ${2 * RADIUS + 2 * STROKE_WIDTH}`}
          className="rotate-[-90deg]"
        >
          <defs>
            <linearGradient id="emerald-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#059669" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
          </defs>

          {/* Background track */}
          <circle
            cx={RADIUS + STROKE_WIDTH}
            cy={RADIUS + STROKE_WIDTH}
            r={RADIUS}
            fill="none"
            stroke="currentColor"
            strokeWidth={STROKE_WIDTH}
            className="text-muted/30"
          />

          {/* Progress arc */}
          <circle
            cx={RADIUS + STROKE_WIDTH}
            cy={RADIUS + STROKE_WIDTH}
            r={RADIUS}
            fill="none"
            stroke="url(#emerald-gradient)"
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={strokeDashoffset}
            className="transition-[stroke-dashoffset] duration-1000 ease-linear"
          />
        </svg>

        {/* Center content */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <AnimatePresence mode="wait">
            {isFinished ? (
              <motion.div
                key="finished"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex flex-col items-center gap-1"
              >
                <span className="text-[11px] font-semibold text-amber-500">
                  Tempo esgotado!
                </span>
                <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                  00:00
                </span>
              </motion.div>
            ) : (
              <motion.button
                key={tickKey}
                onClick={toggleTimer}
                whileTap={{ scale: 0.95 }}
                className="flex flex-col items-center gap-1 rounded-full p-2 transition-colors hover:bg-muted/50"
              >
                <motion.span
                  key={`time-${timeLeft}`}
                  initial={{ opacity: 0.7 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.15 }}
                  className="text-lg font-bold tabular-nums tracking-tight"
                >
                  {formatTime(timeLeft)}
                </motion.span>
                <motion.div
                  animate={{ rotate: isRunning ? 360 : 0 }}
                  transition={{
                    duration: 2,
                    repeat: isRunning ? Infinity : 0,
                    ease: 'linear',
                  }}
                >
                  {isRunning ? (
                    <Pause className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <Play className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                  )}
                </motion.div>
              </motion.button>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Reset button */}
      <button
        onClick={resetTimer}
        className="flex items-center gap-1 rounded-md px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <RotateCcw className="h-3 w-3" />
        Reiniciar
      </button>
    </div>
  );
}
