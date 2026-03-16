import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { Play, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface FreePracticeProps {
  onSelectLevel: (levelId: string) => void;
  onClose: () => void;
}

export const FreePractice: React.FC<FreePracticeProps> = ({ onSelectLevel, onClose }) => {
  const { levels } = useGameStore();
  const { t, i18n } = useTranslation();
  const [searchQuery, setSearchQuery] = useState('');

  const allLevels = Object.values(levels).sort((a, b) => {
    if (a.phase !== b.phase) return a.phase - b.phase;
    return a.levelInPhase - b.levelInPhase;
  });

  const filteredLevels = allLevels.filter(level => 
    level.name[i18n.language as 'en' | 'vn']?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    `Phase ${level.phase} Level ${level.levelInPhase}`.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-full min-h-[600px] bg-zinc-950 rounded-3xl border border-zinc-800 p-8 flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl font-bold font-serif italic text-zinc-100">
          {t('free_practice') || 'Free Practice'}
        </h2>
        <button
          onClick={onClose}
          className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-sm font-medium transition-colors"
        >
          {t('close') || 'Close'}
        </button>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t('search_levels') || 'Search levels...'}
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all text-zinc-100"
        />
      </div>

      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredLevels.map(level => (
            <div 
              key={level.id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-4 flex flex-col justify-between hover:border-indigo-500/50 transition-colors group"
            >
              <div>
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-zinc-100">{level.name[i18n.language as 'en' | 'vn']}</h3>
                  {level.isBoss && <span className="px-2 py-0.5 bg-red-500/20 text-red-400 text-[10px] font-bold uppercase rounded-full">Boss</span>}
                </div>
                <div className="text-xs text-zinc-500 space-y-1">
                  <p>Target: {level.target_wpm} WPM</p>
                  <p>Accuracy: {level.accuracy_threshold}%</p>
                </div>
              </div>
              
              <button
                onClick={() => onSelectLevel(level.id)}
                className="mt-4 w-full py-2 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Play className="w-4 h-4" />
                Play
              </button>
            </div>
          ))}
        </div>
        {filteredLevels.length === 0 && (
          <div className="text-center text-zinc-500 py-12">
            No levels found matching your search.
          </div>
        )}
      </div>
    </div>
  );
};
