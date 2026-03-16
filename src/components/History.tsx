import React from 'react';
import { SessionLog } from '../types';

interface HistoryProps {
  logs: SessionLog[];
  t: (key: string) => string;
  onClear: () => void;
}

export const History: React.FC<HistoryProps> = ({ logs, t, onClear }) => {
  return (
    <div className="w-full max-w-4xl mx-auto mt-12">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-zinc-300">{t('history')}</h3>
        {logs.length > 0 && (
          <button
            onClick={onClear}
            className="text-sm text-red-400 hover:text-red-300 transition-colors"
          >
            {t('clear_history')}
          </button>
        )}
      </div>
      
      {logs.length === 0 ? (
        <p className="text-zinc-500 italic">{t('no_history')}</p>
      ) : (
        <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-zinc-950 text-zinc-400">
              <tr>
                <th className="px-6 py-3 font-medium">Date</th>
                <th className="px-6 py-3 font-medium">{t('level')}</th>
                <th className="px-6 py-3 font-medium">{t('accuracy')}</th>
                <th className="px-6 py-3 font-medium">{t('wpm')}</th>
                <th className="px-6 py-3 font-medium">{t('time')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {logs.map((log, index) => (
                <tr key={index} className="hover:bg-zinc-800/50 transition-colors">
                  <td className="px-6 py-4 text-zinc-300">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-zinc-300">Level {log.levelId}</td>
                  <td className="px-6 py-4 text-zinc-300">{log.accuracy}%</td>
                  <td className="px-6 py-4 text-emerald-400 font-medium">{log.wpm}</td>
                  <td className="px-6 py-4 text-zinc-300">{(log.timeMs / 1000).toFixed(1)}s</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
