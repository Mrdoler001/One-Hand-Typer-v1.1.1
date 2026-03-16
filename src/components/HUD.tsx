import React from 'react';
import { useGameStore } from '../store/gameStore';
import { Shield, Clock, Search, Zap, Coins } from 'lucide-react';
import { motion } from 'framer-motion';

interface HUDProps {
  wpm: number;
  accuracy: number;
  currentStreak: number;
}

export const HUD: React.FC<HUDProps> = ({ wpm, accuracy, currentStreak }) => {
  const { gold, activeItems, useItem, inventory } = useGameStore();

  return (
    <div className="flex items-center justify-between bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl p-4 mb-8 shadow-2xl">
      {/* Stats */}
      <div className="flex gap-8">
        <div className="flex flex-col">
          <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">WPM</span>
          <span className="text-3xl font-mono text-emerald-400">{wpm.toFixed(0)}</span>
        </div>
        <div className="flex flex-col">
          <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Accuracy</span>
          <span className="text-3xl font-mono text-blue-400">{accuracy.toFixed(0)}%</span>
        </div>
        <div className="flex flex-col">
          <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Combo</span>
          <motion.span 
            key={currentStreak}
            initial={{ scale: 1.2, color: '#fff' }}
            animate={{ scale: 1, color: currentStreak >= 50 ? '#a855f7' : currentStreak >= 10 ? '#f59e0b' : '#a1a1aa' }}
            className="text-3xl font-mono"
          >
            {currentStreak}
          </motion.span>
        </div>
      </div>

      {/* Economy & Items */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 bg-yellow-500/10 px-4 py-2 rounded-xl border border-yellow-500/20">
          <Coins className="w-5 h-5 text-yellow-500" />
          <span className="text-xl font-bold text-yellow-500">{gold}</span>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={() => useItem('shield')}
            disabled={inventory.shield === 0 || activeItems.shield}
            className={`relative p-3 rounded-xl border transition-all ${
              activeItems.shield 
                ? 'bg-blue-500/20 border-blue-500 text-blue-400 shadow-[0_0_15px_rgba(59,130,246,0.5)]' 
                : inventory.shield > 0 
                  ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700' 
                  : 'bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed'
            }`}
          >
            <Shield className="w-5 h-5" />
            <span className="absolute -top-2 -right-2 bg-zinc-800 text-xs font-bold px-1.5 py-0.5 rounded-md border border-zinc-700">
              {inventory.shield}
            </span>
          </button>

          <button 
            onClick={() => useItem('timeWarp')}
            disabled={inventory.timeWarp === 0 || activeItems.timeWarp}
            className={`relative p-3 rounded-xl border transition-all ${
              activeItems.timeWarp 
                ? 'bg-purple-500/20 border-purple-500 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.5)]' 
                : inventory.timeWarp > 0 
                  ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700' 
                  : 'bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span className="absolute -top-2 -right-2 bg-zinc-800 text-xs font-bold px-1.5 py-0.5 rounded-md border border-zinc-700">
              {inventory.timeWarp}
            </span>
          </button>

          <button 
            onClick={() => useItem('magnifier')}
            disabled={inventory.magnifier === 0 || activeItems.magnifier}
            className={`relative p-3 rounded-xl border transition-all ${
              activeItems.magnifier 
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.5)]' 
                : inventory.magnifier > 0 
                  ? 'bg-zinc-800 border-zinc-700 text-zinc-300 hover:bg-zinc-700' 
                  : 'bg-zinc-900 border-zinc-800 text-zinc-600 cursor-not-allowed'
            }`}
          >
            <Search className="w-5 h-5" />
            <span className="absolute -top-2 -right-2 bg-zinc-800 text-xs font-bold px-1.5 py-0.5 rounded-md border border-zinc-700">
              {inventory.magnifier}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
