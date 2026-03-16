import React from 'react';

interface StatsProps {
  accuracy: number;
  wpm: number;
  timeMs: number;
  t: (key: string) => string;
}

export const Stats: React.FC<StatsProps> = ({ accuracy, wpm, timeMs, t }) => {
  const formatTime = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="flex justify-center gap-8 mb-8">
      <div className="flex flex-col items-center">
        <span className="text-sm text-zinc-500 uppercase tracking-wider">{t('accuracy')}</span>
        <span className="text-3xl font-bold text-zinc-100">{accuracy.toFixed(1)}%</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-sm text-zinc-500 uppercase tracking-wider">{t('wpm')}</span>
        <span className="text-3xl font-bold text-emerald-400">{wpm.toFixed(1)}</span>
      </div>
      <div className="flex flex-col items-center">
        <span className="text-sm text-zinc-500 uppercase tracking-wider">{t('time')}</span>
        <span className="text-3xl font-bold text-zinc-100">{formatTime(timeMs)}</span>
      </div>
    </div>
  );
};
