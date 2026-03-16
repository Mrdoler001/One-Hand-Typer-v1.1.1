import { LevelData } from '../store/gameStore';

export const generateLevels = (): Record<string, LevelData> => {
  const levels: Record<string, LevelData> = {};
  const totalPhases = 16; // 16 phases * 25 levels = 400 levels
  const levelsPerPhase = 25;

  for (let phase = 1; phase <= totalPhases; phase++) {
    for (let level = 1; level <= levelsPerPhase; level++) {
      const id = `p${phase}-l${level}`;
      const isBoss = level === levelsPerPhase;
      
      // Difficulty scales from 0.1 to 1.0 across 400 levels
      const globalLevel = (phase - 1) * levelsPerPhase + level;
      const difficulty_index = Math.max(0.1, Math.min(1.0, globalLevel / 400));
      
      // Target WPM scales from 15 to 80
      const target_wpm = Math.floor(15 + (65 * difficulty_index));
      
      // Accuracy threshold scales from 80% to 98%
      const accuracy_threshold = Math.floor(80 + (18 * difficulty_index));
      
      // Word complexity scales from 1 to 5
      const word_complexity = Math.max(1, Math.ceil(5 * difficulty_index));

      levels[id] = {
        id,
        phase,
        levelInPhase: level,
        difficulty_index,
        target_wpm,
        accuracy_threshold,
        word_complexity,
        isBoss,
        name: {
          en: isBoss ? `Phase ${phase} Boss` : `Level ${globalLevel}`,
          vn: isBoss ? `Trùm Giai đoạn ${phase}` : `Cấp độ ${globalLevel}`
        },
        unlocked: globalLevel === 1, // Only first level unlocked initially
        completed: false,
        bestWpm: 0,
        bestAccuracy: 0,
        stars: 0,
        ghostData: []
      };
    }
  }

  return levels;
};

export const initialLevels = generateLevels();
