import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { Lock, Star, Skull, ChevronLeft, Map as MapIcon, Flag, Trophy } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { motion, AnimatePresence } from 'framer-motion';

export const WorldMap: React.FC = () => {
  const { levels, currentLevelId, setCurrentLevel } = useGameStore();
  const { i18n, t } = useTranslation();
  const [view, setView] = useState<'worlds' | 'phases' | 'levels'>('worlds');
  const [selectedWorld, setSelectedWorld] = useState<number | null>(null);
  const [selectedPhase, setSelectedPhase] = useState<number | null>(null);

  const worlds = [
    { id: 1, name: { en: 'The Beginning', vn: 'Khởi Đầu' }, phases: [1, 2, 3, 4], color: 'from-emerald-500 to-teal-600' },
    { id: 2, name: { en: 'The Ascent', vn: 'Thăng Tiến' }, phases: [5, 6, 7, 8], color: 'from-blue-500 to-indigo-600' },
    { id: 3, name: { en: 'The Mastery', vn: 'Tinh Thông' }, phases: [9, 10, 11, 12], color: 'from-purple-500 to-pink-600' },
    { id: 4, name: { en: 'The Legend', vn: 'Huyền Thoại' }, phases: [13, 14, 15, 16], color: 'from-orange-500 to-red-600' },
  ];

  const getRating = (accuracy: number, completed: boolean) => {
    if (!completed) return null;
    if (accuracy === 100) return 'platinum';
    if (accuracy >= 98) return 'gold-3';
    if (accuracy >= 95) return 'gold-2';
    if (accuracy >= 90) return 'gold-1';
    return 'bronze';
  };

  const renderStars = (accuracy: number, completed: boolean) => {
    const rating = getRating(accuracy, completed);
    if (!rating) return null;

    if (rating === 'platinum') {
      return (
        <div className="flex gap-0.5">
          <Star className="w-3 h-3 fill-cyan-300 text-cyan-300 drop-shadow-[0_0_5px_rgba(103,232,249,0.8)]" />
        </div>
      );
    }

    const stars = rating === 'gold-3' ? 3 : rating === 'gold-2' ? 2 : rating === 'gold-1' ? 1 : 0;
    if (stars === 0) return <Star className="w-3 h-3 text-zinc-500" />;

    return (
      <div className="flex gap-0.5">
        {Array.from({ length: stars }).map((_, i) => (
          <Star key={i} className="w-3 h-3 fill-yellow-400 text-yellow-400" />
        ))}
      </div>
    );
  };

  const handleWorldClick = (worldId: number) => {
    setSelectedWorld(worldId);
    setView('phases');
  };

  const handlePhaseClick = (phaseId: number) => {
    setSelectedPhase(phaseId);
    setView('levels');
  };

  const handleBack = () => {
    if (view === 'levels') setView('phases');
    else if (view === 'phases') setView('worlds');
  };

  return (
    <div className="w-full min-h-[600px] bg-zinc-950 rounded-3xl border border-zinc-800 p-8 relative overflow-hidden">
      {/* Background Decoration */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500 rounded-full blur-[120px]" />
      </div>

      <div className="relative z-10 h-full flex flex-col">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            {view !== 'worlds' && (
              <button 
                onClick={handleBack}
                className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}
            <h2 className="text-3xl font-bold font-serif italic text-zinc-100">
              {view === 'worlds' ? t('saga_map') : 
               view === 'phases' ? (worlds.find(w => w.id === selectedWorld)?.name[i18n.language as 'en' | 'vn'] || 'World') :
               `Phase ${selectedPhase}`}
            </h2>
          </div>
          
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 text-zinc-400 text-sm">
              <Trophy className="w-4 h-4 text-yellow-500" />
              <span>{Object.values(levels).filter(l => l.completed).length} / {Object.values(levels).length}</span>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {view === 'worlds' && (
            <motion.div 
              key="worlds"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {worlds.map(world => {
                const completedInWorld = Object.values(levels).filter(l => world.phases.includes(l.phase) && l.completed).length;
                const totalInWorld = world.phases.length * 25;
                const progress = (completedInWorld / totalInWorld) * 100;
                const isUnlocked = world.id === 1 || Object.values(levels).some(l => l.phase === (world.id - 1) * 4 && l.completed);

                return (
                  <button
                    key={world.id}
                    disabled={!isUnlocked}
                    onClick={() => handleWorldClick(world.id)}
                    className={`group relative h-64 rounded-3xl overflow-hidden border transition-all ${
                      isUnlocked ? 'border-zinc-800 hover:border-zinc-500 hover:scale-[1.02]' : 'border-zinc-900 opacity-50 grayscale cursor-not-allowed'
                    }`}
                  >
                    <div className={`absolute inset-0 bg-gradient-to-br ${world.color} opacity-20 group-hover:opacity-30 transition-opacity`} />
                    <div className="absolute inset-0 p-6 flex flex-col justify-between">
                      <div className="flex justify-between items-start">
                        <MapIcon className="w-10 h-10 text-white/50" />
                        {!isUnlocked && <Lock className="w-6 h-6 text-zinc-500" />}
                      </div>
                      <div>
                        <h3 className="text-2xl font-bold text-white mb-1">{world.name[i18n.language as 'en' | 'vn']}</h3>
                        <p className="text-white/60 text-sm mb-4">World {world.id}</p>
                        <div className="w-full h-2 bg-black/30 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                            className="h-full bg-white/50"
                          />
                        </div>
                        <p className="text-right text-xs text-white/40 mt-2 font-bold">{completedInWorld}/{totalInWorld}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </motion.div>
          )}

          {view === 'phases' && (
            <motion.div 
              key="phases"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {worlds.find(w => w.id === selectedWorld)?.phases.map(phaseId => {
                const phaseLevels = Object.values(levels).filter(l => l.phase === phaseId);
                const completedCount = phaseLevels.filter(l => l.completed).length;
                const isUnlocked = phaseId === 1 || Object.values(levels).some(l => l.phase === phaseId - 1 && l.completed);

                return (
                  <button
                    key={phaseId}
                    disabled={!isUnlocked}
                    onClick={() => handlePhaseClick(phaseId)}
                    className={`group relative p-6 rounded-2xl border transition-all ${
                      isUnlocked ? 'bg-zinc-900 border-zinc-800 hover:border-indigo-500 hover:bg-zinc-800' : 'bg-zinc-950 border-zinc-900 opacity-50 cursor-not-allowed'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-4">
                      <div className={`p-3 rounded-xl ${isUnlocked ? 'bg-indigo-500/10 text-indigo-400' : 'bg-zinc-800 text-zinc-600'}`}>
                        <Flag className="w-6 h-6" />
                      </div>
                      {!isUnlocked && <Lock className="w-5 h-5 text-zinc-700" />}
                    </div>
                    <h3 className="text-xl font-bold text-zinc-100 mb-1">Phase {phaseId}</h3>
                    <div className="flex justify-between items-end mt-4">
                      <div className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
                        Progress
                      </div>
                      <div className="text-sm font-bold text-indigo-400">
                        {completedCount} / 25
                      </div>
                    </div>
                    <div className="w-full h-1.5 bg-zinc-800 rounded-full mt-2 overflow-hidden">
                      <div className="h-full bg-indigo-500" style={{ width: `${(completedCount / 25) * 100}%` }} />
                    </div>
                  </button>
                );
              })}
            </motion.div>
          )}

          {view === 'levels' && (
            <motion.div 
              key="levels"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4"
            >
              {Object.values(levels)
                .filter(l => l.phase === selectedPhase)
                .sort((a, b) => a.levelInPhase - b.levelInPhase)
                .map((level) => {
                  const isCurrent = currentLevelId === level.id;
                  const rating = getRating(level.bestAccuracy, level.completed);
                  
                  return (
                    <button
                      key={level.id}
                      disabled={!level.unlocked}
                      onClick={() => setCurrentLevel(level.id)}
                      className={`group relative aspect-square rounded-2xl flex flex-col items-center justify-center gap-2 transition-all ${
                        isCurrent 
                          ? 'bg-indigo-500 text-white shadow-[0_0_30px_rgba(99,102,241,0.4)] scale-105 z-10' 
                          : level.completed 
                            ? 'bg-zinc-900 border border-emerald-500/50 hover:border-emerald-500' 
                            : level.unlocked 
                              ? 'bg-zinc-900 border border-zinc-800 hover:border-zinc-600' 
                              : 'bg-zinc-950 border border-zinc-900 opacity-40 cursor-not-allowed'
                      }`}
                    >
                      {level.isBoss ? (
                        <Skull className={`w-8 h-8 ${level.completed ? 'text-emerald-400' : isCurrent ? 'text-white' : 'text-red-500'}`} />
                      ) : !level.unlocked ? (
                        <Lock className="w-6 h-6 text-zinc-700" />
                      ) : (
                        <span className={`text-2xl font-black ${isCurrent ? 'text-white' : 'text-zinc-100'}`}>{level.levelInPhase}</span>
                      )}
                      
                      {level.completed && (
                        <div className="absolute bottom-3 flex flex-col items-center gap-1">
                          {renderStars(level.bestAccuracy, level.completed)}
                        </div>
                      )}

                      {/* Hover Info */}
                      <div className="absolute inset-0 bg-zinc-900 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-2 text-center pointer-events-none border border-zinc-600">
                        <p className="text-[10px] font-bold text-zinc-400 uppercase mb-1">{level.name[i18n.language as 'en' | 'vn']}</p>
                        {level.completed ? (
                          <>
                            <p className="text-xs font-bold text-emerald-400">{level.bestWpm.toFixed(0)} WPM</p>
                            <p className="text-[10px] text-zinc-500">{level.bestAccuracy.toFixed(0)}% Acc</p>
                          </>
                        ) : (
                          <>
                            <p className="text-xs font-bold text-zinc-300">{level.target_wpm} WPM</p>
                            <p className="text-[10px] text-zinc-500">Goal</p>
                          </>
                        )}
                      </div>
                    </button>
                  );
                })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

