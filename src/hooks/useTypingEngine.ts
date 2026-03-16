import { useState, useEffect, useCallback, useRef } from 'react';
import { AppConfig, SessionLog, Level } from '../types';
import { generateWords } from '../utils/words';
import { validateVietnameseWord } from '../utils/vietnamese';
import { useGameStore, KeyEvent } from '../store/gameStore';
import { playKeystroke, playPowerUp, playElectricAura, playError, triggerScreenShake, triggerPerfectWordParticles, playLevelComplete, triggerStreakFire } from '../components/FXManager';

interface UseTypingEngineProps {
  config: AppConfig;
  onSessionComplete: (log: SessionLog) => void;
  selectedKeys?: string[];
  isActive?: boolean;
}

export function useTypingEngine({ config, onSessionComplete, selectedKeys = [], isActive = true }: UseTypingEngineProps) {
  const { currentLevelId, levels, addGold, completeLevel, activeItems } = useGameStore();
  
  // Determine current level from store or fallback to config
  const currentSagaLevel = currentLevelId ? levels[currentLevelId] : null;
  const initialLevel: Level = currentSagaLevel ? {
    id: currentSagaLevel.id,
    name: currentSagaLevel.name,
    type: 'selective_random', // Fallback type, we'll generate text based on complexity
    warmup: ''
  } : config.levels[0];

  const [currentLevel, setCurrentLevel] = useState<Level>(initialLevel);

  useEffect(() => {
    if (currentLevelId) {
      const sagaLevel = levels[currentLevelId];
      if (sagaLevel) {
        setCurrentLevel({
          id: sagaLevel.id,
          name: sagaLevel.name,
          type: 'selective_random',
          warmup: ''
        });
      }
    }
  }, [currentLevelId, levels]);

  const [targetTokens, setTargetTokens] = useState<string[]>([]);
  const [inputTokens, setInputTokens] = useState<string[]>([]);
  const [currentWordBuffer, setCurrentWordBuffer] = useState<string>('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [errors, setErrors] = useState<number>(0);
  const [isFinished, setIsFinished] = useState<boolean>(false);
  const [activeLayer, setActiveLayer] = useState<number>(0);
  const [shakeError, setShakeError] = useState<boolean>(false);
  const [activeKeys, setActiveKeys] = useState<string[]>([]);
  const [sessionStars, setSessionStars] = useState<number>(0);
  
  // Game Mechanics State
  const [currentStreak, setCurrentStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  
  const inputRef = useRef<string[]>([]);
  const errorsRef = useRef<number>(0);
  const activeLayerRef = useRef<number>(0);
  const activeKeysRef = useRef<Set<string>>(new Set());
  
  // Ghost & Tracking
  const ghostDataRef = useRef<KeyEvent[]>([]);
  const lastKeystrokeTimeRef = useRef<number>(Date.now());
  const bossTimerRef = useRef<NodeJS.Timeout | null>(null);
  const isCustomTextRef = useRef<boolean>(false);

  // Focus and mouse boundary tracking
  const [isFocused, setIsFocused] = useState(true);
  const [isMouseInside, setIsMouseInside] = useState(true);

  useEffect(() => {
    const handleFocus = () => setIsFocused(true);
    const handleBlur = () => {
      setIsFocused(false);
      setActiveLayer(0);
      activeLayerRef.current = 0;
      activeKeysRef.current.clear();
      setActiveKeys([]);
    };
    const handleMouseEnter = () => setIsMouseInside(true);
    const handleMouseLeave = () => {
      setIsMouseInside(false);
      setActiveLayer(0);
      activeLayerRef.current = 0;
      activeKeysRef.current.clear();
      setActiveKeys([]);
    };

    window.addEventListener('focus', handleFocus);
    window.addEventListener('blur', handleBlur);
    document.body.addEventListener('mouseenter', handleMouseEnter);
    document.body.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('blur', handleBlur);
      document.body.removeEventListener('mouseenter', handleMouseEnter);
      document.body.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  const isVietnameseLevel = currentLevel.type === 'vietnamese' || currentLevel.type === 'selective_vn_words';

  const tokenizeText = useCallback((text: string, isVn: boolean) => {
    const tokens: string[] = [];
    if (isVn) {
      let currentWord = '';
      for (let i = 0; i < text.length; i++) {
        if (text[i] === ' ') {
          if (currentWord) {
            tokens.push(currentWord);
            currentWord = '';
          }
          tokens.push(' ');
        } else {
          currentWord += text[i];
        }
      }
      if (currentWord) {
        tokens.push(currentWord);
      }
      return tokens;
    }

    let i = 0;
    while (i < text.length) {
      let matchedMacro = false;
      if (text[i] === '[') {
        for (const macro of config.macros) {
          if (text.startsWith(macro.label, i)) {
            tokens.push(macro.label);
            i += macro.label.length;
            matchedMacro = true;
            break;
          }
        }
      }
      if (!matchedMacro) {
        tokens.push(text[i]);
        i++;
      }
    }
    return tokens;
  }, [config.macros]);

  const initLevel = useCallback((level: Level, customText?: string) => {
    isCustomTextRef.current = !!customText;
    let text = customText || '';
    if (!text) {
      if (level.type === 'warmup' && level.warmup) {
        text = level.warmup;
      } else {
        // If it's a saga level, use its complexity
        const sagaLevel = levels[level.id];
        const wordCount = sagaLevel ? Math.max(8, sagaLevel.word_complexity * 5) : 8;
        const complexity = sagaLevel ? sagaLevel.word_complexity : 1;
        text = generateWords(level.type, wordCount, selectedKeys, complexity);
      }
    }
    const isVn = level.type === 'vietnamese' || level.type === 'selective_vn_words';
    setTargetTokens(tokenizeText(text, isVn));
    setInputTokens([]);
    setCurrentWordBuffer('');
    inputRef.current = [];
    setStartTime(null);
    setErrors(0);
    errorsRef.current = 0;
    setIsFinished(false);
    setActiveLayer(0);
    activeLayerRef.current = 0;
    setCurrentStreak(0);
    setMaxStreak(0);
    ghostDataRef.current = [];
    
    if (bossTimerRef.current) {
      clearTimeout(bossTimerRef.current);
    }
  }, [selectedKeys, tokenizeText, levels]);

  useEffect(() => {
    initLevel(currentLevel);
  }, [currentLevel, initLevel]);

  // Handle Boss Mode Timeout
  const resetBossTimer = useCallback(() => {
    const sagaLevel = levels[currentLevel.id];
    if (sagaLevel?.isBoss && !isFinished && startTime) {
      if (bossTimerRef.current) clearTimeout(bossTimerRef.current);
      bossTimerRef.current = setTimeout(() => {
        // Boss caught up!
        playError();
        triggerScreenShake(20);
        initLevel(currentLevel); // Reset level
      }, 2000);
    }
  }, [currentLevel, isFinished, startTime, levels, initLevel]);

  const getMappedKey = useCallback((code: string, layerId: number): string | null => {
    const layer = config.layers.find(l => l.id === layerId);
    if (layer && layer.map[code]) return layer.map[code];
    if (layerId !== 0) {
      const baseLayer = config.layers.find(l => l.id === 0);
      if (baseLayer && baseLayer.map[code]) return baseLayer.map[code];
    }
    return null;
  }, [config.layers]);

  const recordKeystroke = (key: string, isCorrect: boolean) => {
    if (!startTime) return;
    const timestamp = Date.now() - startTime;
    ghostDataRef.current.push({ key, timestamp, isCorrect });
  };

  const handleCorrectKeystroke = (key: string) => {
    playKeystroke();
    setCurrentStreak(prev => {
      const newStreak = prev + 1;
      setMaxStreak(m => Math.max(m, newStreak));
      if (newStreak > 0 && newStreak % 50 === 0) {
        playElectricAura();
        triggerStreakFire();
      }
      else if (newStreak > 0 && newStreak % 10 === 0) {
        playPowerUp();
        triggerStreakFire();
      }
      return newStreak;
    });
    recordKeystroke(key, true);
    resetBossTimer();
  };

  const handleErrorKeystroke = (key: string) => {
    if (!activeItems.shield) {
      errorsRef.current += 1;
      setErrors(errorsRef.current);
      setCurrentStreak(0);
    }
    playError();
    triggerScreenShake(Math.max(10, currentStreak / 2));
    setShakeError(true);
    setTimeout(() => setShakeError(false), 200);
    recordKeystroke(key, false);
    resetBossTimer();

    if (config.settings.hardcoreMode) {
      initLevel(currentLevel);
    }
  };

  const finishLevel = useCallback(() => {
    setIsFinished(true);
    if (bossTimerRef.current) clearTimeout(bossTimerRef.current);
    
    // Time Warp logic: if active, pretend time was 20% faster
    const actualTimeMs = Date.now() - (startTime || Date.now());
    const timeMs = activeItems.timeWarp ? actualTimeMs * 0.8 : actualTimeMs;
    
    const totalTokens = targetTokens.length;
    const accuracy = Math.max(0, ((totalTokens - errorsRef.current) / totalTokens) * 100);
    const wpm = (totalTokens / 5) / (timeMs / 60000);
    
    // Calculate Gold
    const wordsTyped = totalTokens / 5;
    const streakBonus = Math.floor(maxStreak / 10) * 5;
    const goldEarned = Math.floor((wordsTyped * (accuracy / 100)) + streakBonus);
    
    if (goldEarned > 0 && !isCustomTextRef.current) {
      addGold(goldEarned);
    }

    const sagaLevel = levels[currentLevel.id];
    const isPlatinum = accuracy === 100;
    playLevelComplete(isPlatinum);

    let stars = 0;
    if (sagaLevel) {
      if (wpm >= sagaLevel.target_wpm && accuracy >= sagaLevel.accuracy_threshold) {
        stars = 3;
      } else if (wpm >= sagaLevel.target_wpm * 0.8 && accuracy >= sagaLevel.accuracy_threshold - 5) {
        stars = 2;
      } else if (wpm >= sagaLevel.target_wpm * 0.6 && accuracy >= sagaLevel.accuracy_threshold - 10) {
        stars = 1;
      }
    }
    setSessionStars(stars);

    if (stars === 3) {
      useGameStore.getState().unlockSkin('master');
    }
    
    if (selectedKeys.length > 0) {
      useGameStore.getState().unlockSkin('customizer');
    }

    if (sagaLevel && !isCustomTextRef.current) {
      completeLevel(currentLevel.id, wpm, accuracy, ghostDataRef.current);
    }

    onSessionComplete({
      timestamp: Date.now(),
      levelId: currentLevel.id,
      accuracy: Number(accuracy.toFixed(1)),
      wpm: Number(wpm.toFixed(1)),
      timeMs
    });
  }, [startTime, targetTokens.length, activeItems.timeWarp, maxStreak, addGold, levels, currentLevel.id, completeLevel, onSessionComplete, selectedKeys.length]);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isFocused || !isMouseInside || !isActive) return;

    const activeElement = document.activeElement;
    if (activeElement && (activeElement.tagName === 'INPUT' || activeElement.tagName === 'TEXTAREA')) return;

    activeKeysRef.current.add(e.code);
    setActiveKeys(Array.from(activeKeysRef.current));

    if (isFinished) {
      if (e.code === 'Enter') initLevel(currentLevel);
      return;
    }

    let mappedValue = getMappedKey(e.code, activeLayerRef.current);
    let finalKey = mappedValue !== null ? mappedValue : e.key;

    if (finalKey.startsWith('MO(')) {
      e.preventDefault();
      const targetLayer = parseInt(finalKey.match(/MO\((\d+)\)/)?.[1] || '0', 10);
      setActiveLayer(targetLayer);
      activeLayerRef.current = targetLayer;
      return;
    }

    const macro = config.macros.find(m => m.label === finalKey || m.value === finalKey);
    let tokenToAppend = finalKey;
    if (macro) tokenToAppend = macro.label;
    else if (finalKey === 'Enter') tokenToAppend = '\n';
    else if (finalKey === 'Space') tokenToAppend = ' ';

    if (tokenToAppend.length === 1 || macro || finalKey === 'Backspace') {
      if (e.code !== 'F5' && e.code !== 'F12' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault(); 
      }

      if (!startTime) {
        setStartTime(Date.now());
        resetBossTimer();
      }

      if (finalKey === 'Backspace') {
        playKeystroke(); // Just play sound, don't affect streak
        if (isVietnameseLevel) {
          if (currentWordBuffer.length > 0) {
            setCurrentWordBuffer(prev => prev.slice(0, -1));
          } else if (inputRef.current.length > 0) {
            inputRef.current = inputRef.current.slice(0, -2);
            setInputTokens([...inputRef.current]);
          }
        } else {
          inputRef.current = inputRef.current.slice(0, -1);
          setInputTokens([...inputRef.current]);
        }
        return;
      }

      const expectedToken = targetTokens[inputRef.current.length];

      if (isVietnameseLevel) {
        if (expectedToken === ' ') {
          if (tokenToAppend === ' ') {
            handleCorrectKeystroke(tokenToAppend);
            inputRef.current.push(' ');
            setInputTokens([...inputRef.current]);
            if (inputRef.current.length >= targetTokens.length) finishLevel();
          } else {
            handleErrorKeystroke(tokenToAppend);
          }
        } else {
          if (tokenToAppend === ' ') {
            if (validateVietnameseWord(currentWordBuffer, expectedToken)) {
              handleCorrectKeystroke(currentWordBuffer);
              triggerPerfectWordParticles(window.innerWidth / 2, window.innerHeight / 2); // Approximation
              inputRef.current.push(expectedToken);
              setInputTokens([...inputRef.current]);
              setCurrentWordBuffer('');
              if (inputRef.current.length >= targetTokens.length) finishLevel();
            } else {
              handleErrorKeystroke(tokenToAppend);
            }
          } else {
            const newBuffer = currentWordBuffer + tokenToAppend;
            setCurrentWordBuffer(newBuffer);
            playKeystroke(); // Typing inside word
            
            if (validateVietnameseWord(newBuffer, expectedToken)) {
              handleCorrectKeystroke(newBuffer);
              triggerPerfectWordParticles(window.innerWidth / 2, window.innerHeight / 2);
              inputRef.current.push(expectedToken);
              setInputTokens([...inputRef.current]);
              setCurrentWordBuffer('');
              if (inputRef.current.length >= targetTokens.length) finishLevel();
            }
          }
        }
      } else {
        if (tokenToAppend === expectedToken) {
          handleCorrectKeystroke(tokenToAppend);
          inputRef.current.push(tokenToAppend);
          setInputTokens([...inputRef.current]);
          
          // Trigger particles on space (word completion)
          if (tokenToAppend === ' ' || tokenToAppend === '\n') {
             triggerPerfectWordParticles(window.innerWidth / 2, window.innerHeight / 2);
          }

          if (inputRef.current.length === targetTokens.length) finishLevel();
        } else {
          handleErrorKeystroke(tokenToAppend);
        }
      }
    }
  }, [isFocused, isMouseInside, isActive, isFinished, currentLevel, initLevel, getMappedKey, config.macros, startTime, targetTokens, config.settings.hardcoreMode, currentWordBuffer, finishLevel, isVietnameseLevel, resetBossTimer]);

  const handleKeyUp = useCallback((e: KeyboardEvent) => {
    activeKeysRef.current.delete(e.code);
    setActiveKeys(Array.from(activeKeysRef.current));

    let mappedValue = getMappedKey(e.code, activeLayerRef.current);
    const baseMapped = getMappedKey(e.code, 0);
    if (baseMapped?.startsWith('MO(') || mappedValue?.startsWith('MO(')) {
      setActiveLayer(0);
      activeLayerRef.current = 0;
    }
  }, [getMappedKey]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [handleKeyDown, handleKeyUp]);

  return {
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
    ghostData: currentSagaLevel?.ghostData || [],
    resetLevel: () => initLevel(currentLevel),
    setCustomText: (text: string) => initLevel(currentLevel, text)
  };
}
