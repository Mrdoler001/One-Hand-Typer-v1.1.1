import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { Shield, Clock, Search, Coins, X, Palette } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface StoreProps {
  onClose: () => void;
}

export const Store: React.FC<StoreProps> = ({ onClose }) => {
  const { gold, buyItem, inventory, unlockedSkins, activeSkin, setActiveSkin } = useGameStore();
  const { t } = useTranslation();
  const [tab, setTab] = useState<'items' | 'skins'>('items');

  const items = [
    {
      id: 'shield' as const,
      name: 'Shield',
      description: 'Prevents error count from increasing for 5 seconds.',
      icon: <Shield className="w-8 h-8 text-blue-400" />,
      cost: 50,
      color: 'blue'
    },
    {
      id: 'timeWarp' as const,
      name: 'Time Warp',
      description: 'Slows down the WPM clock by 20% for the entire level.',
      icon: <Clock className="w-8 h-8 text-purple-400" />,
      cost: 100,
      color: 'purple'
    },
    {
      id: 'magnifier' as const,
      name: 'Magnifier',
      description: 'Highlights the next physical key on the virtual keyboard.',
      icon: <Search className="w-8 h-8 text-emerald-400" />,
      cost: 30,
      color: 'emerald'
    }
  ];

  const skins = [
    { id: 'default', name: 'Default', description: 'The classic dark theme.' },
    { id: 'legendary', name: 'Legendary', description: 'Unlocked on Day 7 streak. Golden glow.' },
    { id: 'master', name: 'Master', description: 'Unlocked by getting 3 stars on any level. Emerald glow.' },
    { id: 'customizer', name: 'Customizer', description: 'Unlocked by completing a Custom Practice session. Indigo glow.' }
  ];

  return (
    <div className="fixed inset-0 bg-zinc-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
      <div className="bg-zinc-900 border border-zinc-800 rounded-3xl w-full max-w-4xl overflow-hidden shadow-2xl relative flex flex-col max-h-[90vh]">
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-full bg-zinc-800 text-zinc-400 hover:bg-zinc-700 hover:text-white transition-colors z-10"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="p-8 border-b border-zinc-800 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-6">
            <h2 className="text-3xl font-bold font-serif italic text-zinc-100">Store</h2>
            <div className="flex bg-zinc-800 p-1 rounded-xl">
              <button 
                onClick={() => setTab('items')}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${tab === 'items' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                Items
              </button>
              <button 
                onClick={() => setTab('skins')}
                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${tab === 'skins' ? 'bg-zinc-700 text-white' : 'text-zinc-400 hover:text-zinc-200'}`}
              >
                Skins
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-yellow-500/10 px-6 py-3 rounded-2xl border border-yellow-500/20">
            <Coins className="w-6 h-6 text-yellow-500" />
            <span className="text-2xl font-bold text-yellow-500">{gold}</span>
          </div>
        </div>

        <div className="p-8 overflow-y-auto">
          {tab === 'items' ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {items.map(item => (
                <div key={item.id} className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 flex flex-col items-center text-center group hover:border-zinc-600 transition-colors">
                  <div className={`w-20 h-20 rounded-full bg-${item.color}-500/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-bold text-zinc-100 mb-2">{item.name}</h3>
                  <p className="text-zinc-400 text-sm mb-6 flex-1">{item.description}</p>
                  
                  <div className="w-full flex items-center justify-between mb-4 px-4 py-2 bg-zinc-900 rounded-xl">
                    <span className="text-zinc-500 text-sm font-bold uppercase">Owned</span>
                    <span className="text-lg font-bold text-zinc-300">{inventory[item.id]}</span>
                  </div>

                  <button
                    onClick={() => buyItem(item.id, item.cost)}
                    disabled={gold < item.cost}
                    className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                      gold >= item.cost 
                        ? `bg-${item.color}-500 hover:bg-${item.color}-600 text-white shadow-[0_0_15px_rgba(var(--${item.color}-500),0.3)]` 
                        : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    <Coins className="w-4 h-4" />
                    Buy for {item.cost}
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {skins.map(skin => {
                const isUnlocked = unlockedSkins.includes(skin.id);
                const isActive = activeSkin === skin.id;
                
                let borderColor = 'border-zinc-800';
                let shadowColor = '';
                let iconBg = 'bg-zinc-800';
                let iconColor = 'text-zinc-500';
                let activeBtnBg = 'bg-zinc-800 text-zinc-300';

                if (isActive) {
                  if (skin.id === 'legendary') {
                    borderColor = 'border-yellow-500';
                    shadowColor = 'shadow-[0_0_20px_rgba(234,179,8,0.2)]';
                    activeBtnBg = 'bg-yellow-500/20 text-yellow-500 border border-yellow-500/50 cursor-default';
                  } else if (skin.id === 'master') {
                    borderColor = 'border-emerald-500';
                    shadowColor = 'shadow-[0_0_20px_rgba(52,211,153,0.2)]';
                    activeBtnBg = 'bg-emerald-500/20 text-emerald-500 border border-emerald-500/50 cursor-default';
                  } else if (skin.id === 'customizer') {
                    borderColor = 'border-indigo-500';
                    shadowColor = 'shadow-[0_0_20px_rgba(99,102,241,0.2)]';
                    activeBtnBg = 'bg-indigo-500/20 text-indigo-500 border border-indigo-500/50 cursor-default';
                  } else {
                    borderColor = 'border-zinc-500';
                    shadowColor = 'shadow-[0_0_20px_rgba(161,161,170,0.2)]';
                    activeBtnBg = 'bg-zinc-500/20 text-zinc-300 border border-zinc-500/50 cursor-default';
                  }
                }

                if (skin.id === 'legendary') {
                  iconBg = 'bg-gradient-to-br from-yellow-400 to-orange-600';
                  iconColor = 'text-white';
                } else if (skin.id === 'master') {
                  iconBg = 'bg-gradient-to-br from-emerald-400 to-teal-600';
                  iconColor = 'text-white';
                } else if (skin.id === 'customizer') {
                  iconBg = 'bg-gradient-to-br from-indigo-400 to-purple-600';
                  iconColor = 'text-white';
                }

                return (
                  <div key={skin.id} className={`bg-zinc-950 border ${borderColor} ${shadowColor} rounded-2xl p-6 flex items-center gap-6 transition-colors`}>
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 ${iconBg}`}>
                      <Palette className={`w-8 h-8 ${iconColor}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-zinc-100 mb-1">{skin.name}</h3>
                      <p className="text-zinc-400 text-sm mb-4">{skin.description}</p>
                      
                      {isUnlocked ? (
                        <button
                          onClick={() => setActiveSkin(skin.id)}
                          disabled={isActive}
                          className={`px-6 py-2 rounded-lg font-bold text-sm transition-all ${
                            isActive 
                              ? activeBtnBg 
                              : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                          }`}
                        >
                          {isActive ? 'Equipped' : 'Equip'}
                        </button>
                      ) : (
                        <div className="px-4 py-2 bg-zinc-900 rounded-lg border border-zinc-800 inline-block">
                          <span className="text-zinc-500 text-sm font-bold">Locked</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
