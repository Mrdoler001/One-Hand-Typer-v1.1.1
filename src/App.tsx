import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Settings2, Edit3, ShieldAlert, ShoppingCart, Map, Play } from 'lucide-react';
import './i18n';
import { defaultConfig } from './utils/config';
import { useTypingEngine } from './hooks/useTypingEngine';
import { TypingArea } from './components/TypingArea';
import { Keyboard, defaultKeyLabels } from './components/Keyboard';
import { Stats } from './components/Stats';
import { History } from './components/History';
import { Editor } from './components/Editor';
import { HUD } from './components/HUD';
import { WorldMap } from './components/WorldMap';
import { Store } from './components/Store';
import { FreePractice } from './components/FreePractice';
import { SessionLog, AppConfig } from './types';
import { useGameStore } from './store/gameStore';
import { initialLevels } from './data/levels';
import { FXManager } from './components/FXManager';

export default function App() {
  const { t, i18n } = useTranslation();
  const [logs, setLogs] = useState<SessionLog[]>([]);
  const [customTextInput, setCustomTextInput] = useState('');
  const [view, setView] = useState<'practice' | 'editor' | 'map' | 'store' | 'free_practice'>('map');
  const [config, setConfig] = useState<AppConfig>(defaultConfig);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [activePracticeKeys, setActivePracticeKeys] = useState<string[]>([]);
  const [isSelectiveMode, setIsSelectiveMode] = useState(false);
  const [isFreePracticeMode, setIsFreePracticeMode] = useState(false);

  const { initLevels, checkIn, currentLevelId, setCurrentLevel: setGameLevel, levels } = useGameStore();

  // Initialize Game Store
  useEffect(() => {
    initLevels(initialLevels);
    checkIn();
  }, [initLevels, checkIn]);

  // Load history and config from local storage
  useEffect(() => {
    const savedLogs = localStorage.getItem('oneHandTyperLogs');
    if (savedLogs) {
      try {
        setLogs(JSON.parse(savedLogs));
      } catch (e) {
        console.error('Failed to parse logs', e);
      }
    }
    
    const savedConfig = localStorage.getItem('oneHandTyperConfig');
    if (savedConfig) {
      try {
        setConfig(JSON.parse(savedConfig));
      } catch (e) {
        console.error('Failed to parse config', e);
      }
    }
    
    const savedLang = localStorage.getItem('oneHandTyperLang');
    if (savedLang) {
      i18n.changeLanguage(savedLang);
    }
  }, [i18n]);

  const handleSessionComplete = (log: SessionLog) => {
    const newLogs = [log, ...logs].slice(0, 50); // Keep last 50
    setLogs(newLogs);
    localStorage.setItem('oneHandTyperLogs', JSON.stringify(newLogs));
  };

  const {
    targetTokens,
    inputTokens,
    currentWordBuffer,
    errors,
    isFinished,
    activeLayer,
    shakeError,
    activeKeys,
    currentLevel,
    setCurrentLevel,
    currentStreak,
    startTime,
    sessionStars,
    ghostData,
    resetLevel,
    setCustomText
  } = useTypingEngine({
    config,
    onSessionComplete: handleSessionComplete,
    selectedKeys: activePracticeKeys,
    isActive: view === 'practice'
  });

  // Switch to practice view when a level is selected
  useEffect(() => {
    if (currentLevelId && view === 'map') {
      setView('practice');
    }
  }, [currentLevelId, view]);

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'vn' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('oneHandTyperLang', newLang);
  };

  const toggleHardcore = () => {
    const newConfig = {
      ...config,
      settings: { ...config.settings, hardcoreMode: !config.settings.hardcoreMode }
    };
    setConfig(newConfig);
    localStorage.setItem('oneHandTyperConfig', JSON.stringify(newConfig));
  };

  const clearHistory = () => {
    setLogs([]);
    localStorage.removeItem('oneHandTyperLogs');
  };

  const handleCustomTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (customTextInput.trim()) {
      setGameLevel(null);
      setCustomText(customTextInput.trim());
      setCustomTextInput('');
    }
  };

  const handleKeySelect = (code: string) => {
    const baseLayer = config.layers.find(l => l.id === 0);
    const label = baseLayer?.map[code] || defaultKeyLabels[code] || code;
    const lowerLabel = label.toLowerCase();
    
    if (lowerLabel.length === 1) {
      setSelectedKeys(prev => 
        prev.includes(lowerLabel) 
          ? prev.filter(k => k !== lowerLabel)
          : [...prev, lowerLabel]
      );
    }
  };

  const handleSaveConfig = (newConfig: AppConfig) => {
    setConfig(newConfig);
    localStorage.setItem('oneHandTyperConfig', JSON.stringify(newConfig));
    setView('practice');
  };

  // Calculate live stats
  const timeElapsed = isFinished 
    ? (logs[0]?.timeMs || 0) 
    : 0;
  
  const [liveWpm, setLiveWpm] = useState(0);

  useEffect(() => {
    if (!startTime || isFinished || targetTokens.length === 0 || inputTokens.length === 0) {
      if (isFinished && logs.length > 0) {
        setLiveWpm(logs[0].wpm);
      } else if (!startTime) {
        setLiveWpm(0);
      }
      return;
    }

    const interval = setInterval(() => {
      const elapsedMs = Date.now() - startTime;
      if (elapsedMs > 0) {
        const currentWpm = (inputTokens.length / 5) / (elapsedMs / 60000);
        setLiveWpm(currentWpm);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [startTime, isFinished, inputTokens.length, targetTokens.length, logs]);

  const liveAccuracy = targetTokens.length > 0 
    ? Math.max(0, ((targetTokens.length - errors) / targetTokens.length) * 100)
    : 100;

  if (view === 'editor') {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500/30">
        <Editor config={config} onSave={handleSaveConfig} onClose={() => setView('practice')} t={t} />
      </div>
    );
  }

  const getDynamicBackground = () => {
    if (view !== 'practice' || isFinished) return 'bg-zinc-950';
    if (liveWpm > 100) return 'bg-orange-950/40';
    if (liveWpm > 60) return 'bg-indigo-950/40';
    if (liveWpm > 30) return 'bg-emerald-950/20';
    return 'bg-zinc-950';
  };

  const handleGoToMap = () => {
    setGameLevel(null);
    setIsFreePracticeMode(false);
    setActivePracticeKeys([]);
    setSelectedKeys([]);
    setView('map');
  };

  const handleNextLevel = () => {
    if (!currentLevelId) return;
    const currentLevelObj = levels[currentLevelId];
    if (!currentLevelObj) return;

    let nextPhase = currentLevelObj.phase;
    let nextLevelInPhase = currentLevelObj.levelInPhase + 1;

    if (nextLevelInPhase > 25) {
      nextPhase++;
      nextLevelInPhase = 1;
    }

    const nextLevelId = `p${nextPhase}-l${nextLevelInPhase}`;
    if (levels[nextLevelId]) {
      setGameLevel(nextLevelId);
    } else {
      handleGoToMap();
    }
  };

  return (
    <div className={`min-h-screen text-zinc-100 font-sans selection:bg-emerald-500/30 transition-colors duration-1000 ${getDynamicBackground()}`}>
      <FXManager />
      
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleGoToMap}>
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <span className="font-bold text-zinc-950">1H</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">{t('app_title')}</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={() => setView('free_practice')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors text-sm font-medium ${
                view === 'free_practice' ? 'bg-emerald-500/20 text-emerald-400' : 'hover:bg-zinc-800 text-zinc-400'
              }`}
            >
              <Play className="w-4 h-4" />
              {t('free_practice') || 'Free Practice'}
            </button>
            <button
              onClick={handleGoToMap}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors text-sm font-medium ${
                view === 'map' ? 'bg-indigo-500/20 text-indigo-400' : 'hover:bg-zinc-800 text-zinc-400'
              }`}
            >
              <Map className="w-4 h-4" />
              Saga Map
            </button>
            <button
              onClick={() => setView('store')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-zinc-800 transition-colors text-sm font-medium text-yellow-500"
            >
              <ShoppingCart className="w-4 h-4" />
              Store
            </button>
            <button
              onClick={toggleHardcore}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors text-sm font-medium ${
                config.settings.hardcoreMode ? 'bg-red-500/20 text-red-400' : 'hover:bg-zinc-800 text-zinc-400'
              }`}
              title="Hardcore Mode: Reset on error"
            >
              <ShieldAlert className="w-4 h-4" />
              Hardcore
            </button>
            <button
              onClick={() => setView('editor')}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-zinc-800 transition-colors text-sm font-medium text-zinc-300"
            >
              <Edit3 className="w-4 h-4" />
              Editor
            </button>
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md hover:bg-zinc-800 transition-colors text-sm font-medium text-zinc-300"
            >
              <Globe className="w-4 h-4" />
              {i18n.language.toUpperCase()}
            </button>
            <div className="h-4 w-px bg-zinc-800" />
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <Settings2 className="w-4 h-4" />
              <span>{config.profile}</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {view === 'store' && <Store onClose={() => setView('map')} />}
        {view === 'free_practice' && (
          <FreePractice 
            onSelectLevel={(id) => {
              setGameLevel(id);
              setIsFreePracticeMode(true);
              setView('practice');
            }} 
            onClose={() => setView('map')} 
          />
        )}
        
        {view === 'map' ? (
          <WorldMap />
        ) : view === 'practice' ? (
          <>
            <HUD 
              wpm={isFinished ? (logs[0]?.wpm || 0) : liveWpm} 
              accuracy={isFinished ? (logs[0]?.accuracy || 100) : liveAccuracy} 
              currentStreak={currentStreak} 
            />

            {/* Custom Text Input */}
            <form onSubmit={handleCustomTextSubmit} className="max-w-md mx-auto mb-12 flex gap-2">
              <input
                type="text"
                value={customTextInput}
                onChange={(e) => setCustomTextInput(e.target.value)}
                placeholder={t('custom_text')}
                className="flex-1 bg-zinc-900 border border-zinc-800 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-all"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-sm font-medium transition-colors"
              >
                {t('generate')}
              </button>
            </form>

            {/* Stats */}
            <Stats 
              accuracy={isFinished ? (logs[0]?.accuracy || 100) : liveAccuracy} 
              wpm={isFinished ? (logs[0]?.wpm || 0) : 0} 
              timeMs={timeElapsed} 
              t={t} 
            />

            {/* Typing Area */}
            <TypingArea
              targetTokens={targetTokens}
              inputTokens={inputTokens}
              currentWordBuffer={currentWordBuffer}
              shakeError={shakeError}
              isFinished={isFinished}
              onReset={resetLevel}
              onNextLevel={currentLevelId ? handleNextLevel : undefined}
              onReturnToMap={handleGoToMap}
              t={t}
              startTime={startTime}
              sessionStars={sessionStars}
              ghostData={ghostData}
            />

            {/* Virtual Keyboard */}
            <div className="mt-8">
              <div className="flex flex-col items-center justify-center mb-4 gap-2">
                <p className="text-center text-zinc-500 text-sm">Click keys to manually select them for practice</p>
                {selectedKeys.length > 0 && (
                  <button
                    onClick={() => {
                      setActivePracticeKeys(selectedKeys);
                      resetLevel();
                    }}
                    className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition-colors"
                  >
                    Start Custom Practice with {selectedKeys.length} keys
                  </button>
                )}
              </div>
              <Keyboard 
                config={config} 
                activeLayer={activeLayer} 
                activeKeys={activeKeys}
                selectedKeys={selectedKeys}
                onKeySelect={handleKeySelect}
              />
            </div>

            {/* History */}
            <History logs={logs} t={t} onClear={clearHistory} />
          </>
        ) : null}
      </main>
    </div>
  );
}
