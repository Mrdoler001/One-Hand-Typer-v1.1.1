import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { KeyEvent, useGameStore } from '../store/gameStore';

import { Star } from 'lucide-react';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TypingAreaProps {
  targetTokens: string[];
  inputTokens: string[];
  currentWordBuffer?: string;
  shakeError: boolean;
  isFinished: boolean;
  onReset: () => void;
  onNextLevel?: () => void;
  onReturnToMap?: () => void;
  t: (key: string) => string;
  startTime: number | null;
  sessionStars?: number;
  ghostData: KeyEvent[];
}

export const TypingArea: React.FC<TypingAreaProps> = ({
  targetTokens,
  inputTokens,
  currentWordBuffer = '',
  shakeError,
  isFinished,
  onReset,
  onNextLevel,
  onReturnToMap,
  t,
  startTime,
  sessionStars = 0,
  ghostData
}) => {
  const [ghostProgress, setGhostProgress] = useState(0);
  const [bossTimeLeft, setBossTimeLeft] = useState(100);
  const { activeSkin, levels, currentLevelId } = useGameStore();
  
  const currentLevel = currentLevelId ? levels[currentLevelId] : null;
  const isBoss = currentLevel?.isBoss || false;

  const getSkinClasses = (type: 'correct' | 'current' | 'input-correct' | 'cursor' | 'glow') => {
    switch (activeSkin) {
      case 'legendary':
        if (type === 'correct') return "text-yellow-400/50";
        if (type === 'current') return "text-yellow-100 border-b-2 border-yellow-400";
        if (type === 'input-correct') return "text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]";
        if (type === 'cursor') return "bg-yellow-400 shadow-[0_0_10px_rgba(250,204,21,0.8)]";
        if (type === 'glow') return "shadow-[0_0_30px_rgba(250,204,21,0.15)] border-yellow-500/30";
        break;
      case 'master':
        if (type === 'correct') return "text-emerald-400/50";
        if (type === 'current') return "text-emerald-100 border-b-2 border-emerald-400";
        if (type === 'input-correct') return "text-emerald-400 drop-shadow-[0_0_8px_rgba(52,211,153,0.5)]";
        if (type === 'cursor') return "bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]";
        if (type === 'glow') return "shadow-[0_0_30px_rgba(52,211,153,0.15)] border-emerald-500/30";
        break;
      case 'customizer':
        if (type === 'correct') return "text-indigo-400/50";
        if (type === 'current') return "text-indigo-100 border-b-2 border-indigo-400";
        if (type === 'input-correct') return "text-indigo-400 drop-shadow-[0_0_8px_rgba(99,102,241,0.5)]";
        if (type === 'cursor') return "bg-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.8)]";
        if (type === 'glow') return "shadow-[0_0_30px_rgba(99,102,241,0.15)] border-indigo-500/30";
        break;
      default:
        if (type === 'correct') return "text-emerald-400/50";
        if (type === 'current') return "text-zinc-300 border-b-2 border-emerald-400";
        if (type === 'input-correct') return "text-emerald-400";
        if (type === 'cursor') return "bg-emerald-400";
        if (type === 'glow') return "border-zinc-800";
        break;
    }
  };

  useEffect(() => {
    if (!startTime || isFinished || ghostData.length === 0) return;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      // Find how many keys the ghost had typed by this time
      let ghostKeysTyped = 0;
      for (const event of ghostData) {
        if (event.timestamp <= elapsed) {
          ghostKeysTyped++;
        } else {
          break;
        }
      }
      
      const totalGhostKeys = ghostData.length;
      if (totalGhostKeys > 0) {
        setGhostProgress((ghostKeysTyped / totalGhostKeys) * 100);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [startTime, isFinished, ghostData]);

  const [lastKeystrokeTime, setLastKeystrokeTime] = useState<number | null>(null);

  // Update last keystroke time when inputTokens changes
  useEffect(() => {
    if (inputTokens.length > 0) {
      setLastKeystrokeTime(Date.now());
    }
  }, [inputTokens.length]);

  useEffect(() => {
    if (!isBoss || !startTime || isFinished) {
      setBossTimeLeft(100);
      return;
    }

    const interval = setInterval(() => {
      const now = Date.now();
      const lastAction = lastKeystrokeTime || startTime;
      const elapsedSinceAction = now - lastAction;
      
      // 2000ms is the boss timer limit
      const timeLeft = Math.max(0, 2000 - elapsedSinceAction);
      setBossTimeLeft((timeLeft / 2000) * 100);
    }, 50);

    return () => clearInterval(interval);
  }, [isBoss, startTime, isFinished, lastKeystrokeTime]);

  const playerProgress = targetTokens.length > 0 ? (inputTokens.length / targetTokens.length) * 100 : 0;
  const isLeader = playerProgress > ghostProgress && ghostProgress > 0 && !isFinished;

  return (
    <div className={cn(
      "w-full max-w-4xl mx-auto p-6 rounded-2xl shadow-2xl relative overflow-hidden transition-all duration-500 bg-zinc-900 border",
      getSkinClasses('glow')
    )}>
      
      {/* Boss Timer Bar */}
      {isBoss && startTime && !isFinished && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-zinc-800">
          <div 
            className={cn(
              "h-full transition-all duration-75",
              bossTimeLeft > 50 ? "bg-emerald-500" : bossTimeLeft > 25 ? "bg-yellow-500" : "bg-red-500"
            )}
            style={{ width: `${bossTimeLeft}%` }}
          />
        </div>
      )}

      {/* Ghost vs Player Progress Bar */}
      {ghostData.length > 0 && (
        <div className="mb-6 space-y-2 relative">
          <div className="flex justify-between text-xs font-bold uppercase tracking-wider text-zinc-500">
            <span className={isLeader ? "text-emerald-400" : ""}>Player</span>
            <span>Ghost (Best Run)</span>
          </div>
          <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden relative">
            {/* Ghost Progress */}
            <div 
              className="absolute top-0 bottom-0 left-0 bg-zinc-600/50 transition-all duration-75"
              style={{ width: `${ghostProgress}%` }}
            />
            {/* Player Progress */}
            <div 
              className="absolute top-0 bottom-0 left-0 bg-emerald-500 transition-all duration-150"
              style={{ width: `${playerProgress}%` }}
            />
          </div>
          {isLeader && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute -top-6 left-0 text-emerald-400 font-bold text-xs uppercase tracking-widest"
            >
              Leader!
            </motion.div>
          )}
        </div>
      )}

      <motion.div
        animate={shakeError ? { x: [-10, 10, -10, 10, 0] } : {}}
        transition={{ duration: 0.4 }}
        className="relative z-10 flex flex-col gap-4"
      >
        {/* Top Row: Target Text */}
        <div className="min-h-[60px] flex flex-wrap content-start leading-relaxed break-words text-3xl font-mono text-zinc-500">
          {targetTokens.map((token, index) => {
             let state = 'untyped';
             if (index < inputTokens.length) {
               state = inputTokens[index] === token ? 'correct' : 'incorrect';
             } else if (index === inputTokens.length) {
               state = 'current';
             }
             
             return (
                <span 
                 key={`target-${index}`}
                 className={cn(
                   "transition-colors duration-150",
                   state === 'correct' && getSkinClasses('correct'),
                   state === 'incorrect' && "text-red-500/50",
                   state === 'current' && getSkinClasses('current'),
                   token.startsWith('[') && "text-sm px-1 py-0.5 rounded bg-zinc-800 border border-zinc-700 mx-0.5 align-middle"
                 )}
               >
                 {token === ' ' ? '\u00A0' : (token === '\n' ? '↵' : token)}
               </span>
             );
          })}
        </div>

        {/* Bottom Row: Real-time Input */}
        <div className="min-h-[60px] flex flex-wrap content-start leading-relaxed break-words text-3xl font-mono">
          {inputTokens.map((token, index) => {
            const isCorrect = token === targetTokens[index];
            return (
              <span
                key={`input-${index}`}
                className={cn(
                  "transition-colors duration-150",
                  isCorrect ? getSkinClasses('input-correct') : "text-red-500 bg-red-500/20",
                  token === ' ' && !isCorrect && "bg-red-500/40",
                  token.startsWith('[') && "text-sm px-1 py-0.5 rounded bg-zinc-800 border border-zinc-700 mx-0.5 align-middle"
                )}
              >
                {token === ' ' ? '\u00A0' : (token === '\n' ? '↵' : token)}
              </span>
            );
          })}
          {currentWordBuffer && (
            <span className="text-zinc-300">
              {currentWordBuffer}
            </span>
          )}
          {!isFinished && (
            <span className={cn(
              "w-3 h-8 animate-pulse ml-1 inline-block align-middle",
              getSkinClasses('cursor')
            )} />
          )}
        </div>
      </motion.div>

      {isFinished && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-900/90 backdrop-blur-sm"
        >
          <h2 className="text-4xl font-bold text-emerald-400 mb-2 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]">{t('session_complete')}</h2>
          
          {/* Stars Display */}
          <div className="flex gap-2 mb-4">
            {[1, 2, 3].map((star) => (
              <motion.div
                key={star}
                initial={{ opacity: 0, scale: 0, rotate: -180 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ delay: star * 0.2, type: 'spring' }}
              >
                <Star
                  className={cn(
                    "w-12 h-12",
                    star <= sessionStars
                      ? "fill-yellow-400 text-yellow-400 drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]"
                      : "fill-zinc-800 text-zinc-700"
                  )}
                />
              </motion.div>
            ))}
          </div>

          <p className="text-zinc-400 mb-8">{t('press_enter_to_continue')}</p>
          <div className="flex gap-4">
            <button
              onClick={onReset}
              className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold rounded-xl transition-colors border border-zinc-700"
            >
              {t('reset')}
            </button>
            {onNextLevel && sessionStars >= 2 && (
              <button
                onClick={onNextLevel}
                className="px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-900 font-semibold rounded-xl transition-colors shadow-[0_0_15px_rgba(52,211,153,0.4)]"
              >
                {t('next_level')}
              </button>
            )}
            {onReturnToMap && (
              <button
                onClick={onReturnToMap}
                className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl transition-colors shadow-[0_0_15px_rgba(99,102,241,0.4)]"
              >
                {t('saga_map')}
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};
