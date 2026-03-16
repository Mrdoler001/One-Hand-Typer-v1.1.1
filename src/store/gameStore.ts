import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface KeyEvent {
  key: string;
  timestamp: number;
  isCorrect: boolean;
}

export interface LevelData {
  id: string;
  phase: number;
  levelInPhase: number;
  difficulty_index: number; // 0.1 to 1.0
  target_wpm: number;
  accuracy_threshold: number;
  word_complexity: number;
  isBoss: boolean;
  name: { en: string; vn: string };
  unlocked: boolean;
  completed: boolean;
  bestWpm: number;
  bestAccuracy: number;
  stars: number;
  ghostData: KeyEvent[];
}

interface Inventory {
  shield: number;
  timeWarp: number;
  magnifier: number;
}

interface ActiveItems {
  shield: boolean;
  timeWarp: boolean;
  magnifier: boolean;
}

interface GameState {
  gold: number;
  inventory: Inventory;
  activeItems: ActiveItems;
  dailyCheckIn: { streak: number; lastCheckIn: number };
  levels: Record<string, LevelData>;
  currentLevelId: string | null;
  unlockedSkins: string[];
  activeSkin: string;
  
  // Actions
  addGold: (amount: number) => void;
  spendGold: (amount: number) => boolean;
  buyItem: (item: keyof Inventory, cost: number) => boolean;
  useItem: (item: keyof Inventory) => void;
  deactivateItem: (item: keyof ActiveItems) => void;
  checkIn: () => void;
  unlockLevel: (id: string) => void;
  completeLevel: (id: string, wpm: number, accuracy: number, ghostData: KeyEvent[]) => void;
  setCurrentLevel: (id: string | null) => void;
  initLevels: (initialLevels: Record<string, LevelData>) => void;
  setActiveSkin: (skin: string) => void;
  unlockSkin: (skin: string) => void;
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      gold: 0,
      inventory: { shield: 0, timeWarp: 0, magnifier: 0 },
      activeItems: { shield: false, timeWarp: false, magnifier: false },
      dailyCheckIn: { streak: 0, lastCheckIn: 0 },
      levels: {},
      currentLevelId: null,
      unlockedSkins: ['default'],
      activeSkin: 'default',

      addGold: (amount) => set((state) => ({ gold: state.gold + amount })),
      
      spendGold: (amount) => {
        const { gold } = get();
        if (gold >= amount) {
          set({ gold: gold - amount });
          return true;
        }
        return false;
      },

      buyItem: (item, cost) => {
        const success = get().spendGold(cost);
        if (success) {
          set((state) => ({
            inventory: { ...state.inventory, [item]: state.inventory[item] + 1 }
          }));
        }
        return success;
      },

      useItem: (item) => {
        const { inventory } = get();
        if (inventory[item] > 0) {
          set((state) => ({
            inventory: { ...state.inventory, [item]: state.inventory[item] - 1 },
            activeItems: { ...state.activeItems, [item]: true }
          }));
        }
      },

      deactivateItem: (item) => {
        set((state) => ({
          activeItems: { ...state.activeItems, [item]: false }
        }));
      },

      checkIn: () => {
        const now = Date.now();
        const { dailyCheckIn, addGold, unlockedSkins } = get();
        const oneDay = 24 * 60 * 60 * 1000;
        const timeDiff = now - dailyCheckIn.lastCheckIn;

        let newStreak = dailyCheckIn.streak;

        if (timeDiff > oneDay && timeDiff < 2 * oneDay) {
          // Consecutive day
          newStreak += 1;
        } else if (timeDiff >= 2 * oneDay || dailyCheckIn.lastCheckIn === 0) {
          // Streak broken or first check-in
          newStreak = 1;
        } else {
          // Already checked in today
          return;
        }

        set({ dailyCheckIn: { streak: newStreak, lastCheckIn: now } });
        
        // Rewards
        addGold(50 * Math.min(newStreak, 7));
        
        if (newStreak >= 7 && !unlockedSkins.includes('legendary')) {
          set((state) => ({
            unlockedSkins: [...state.unlockedSkins, 'legendary']
          }));
        }
      },

      unlockLevel: (id) => set((state) => {
        if (!state.levels[id]) return state;
        return {
          levels: {
            ...state.levels,
            [id]: { ...state.levels[id], unlocked: true }
          }
        };
      }),

      completeLevel: (id, wpm, accuracy, ghostData) => set((state) => {
        const level = state.levels[id];
        if (!level) return state;

        let stars = 0;
        if (wpm >= level.target_wpm && accuracy >= level.accuracy_threshold) {
          stars = 3;
        } else if (wpm >= level.target_wpm * 0.8 && accuracy >= level.accuracy_threshold - 5) {
          stars = 2;
        } else if (wpm >= level.target_wpm * 0.6 && accuracy >= level.accuracy_threshold - 10) {
          stars = 1;
        }

        const isNewBest = wpm > level.bestWpm;
        const newStars = Math.max(level.stars || 0, stars);
        
        const newLevels = {
          ...state.levels,
          [id]: {
            ...level,
            completed: true,
            bestWpm: Math.max(level.bestWpm, wpm),
            bestAccuracy: Math.max(level.bestAccuracy, accuracy),
            stars: newStars,
            ghostData: isNewBest ? ghostData : level.ghostData
          }
        };

        // Unlock next level if stars >= 2
        if (newStars >= 2) {
          let nextPhase = level.phase;
          let nextLevelInPhase = level.levelInPhase + 1;
          if (nextLevelInPhase > 25) {
            nextPhase++;
            nextLevelInPhase = 1;
          }
          const nextLevelId = `p${nextPhase}-l${nextLevelInPhase}`;
          if (newLevels[nextLevelId]) {
            newLevels[nextLevelId].unlocked = true;
          }
        }

        return { levels: newLevels };
      }),

      setCurrentLevel: (id) => set({ currentLevelId: id }),

      initLevels: (initialLevels) => set((state) => {
        // Merge initial levels with saved progress
        const merged = { ...initialLevels };
        for (const key in state.levels) {
          if (merged[key]) {
            merged[key].unlocked = state.levels[key].unlocked;
            merged[key].completed = state.levels[key].completed;
            merged[key].bestWpm = state.levels[key].bestWpm;
            merged[key].bestAccuracy = state.levels[key].bestAccuracy;
            merged[key].stars = state.levels[key].stars || 0;
            merged[key].ghostData = state.levels[key].ghostData;
          }
        }
        return { levels: merged };
      }),

      setActiveSkin: (skin) => set({ activeSkin: skin }),

      unlockSkin: (skin) => set((state) => {
        if (!state.unlockedSkins.includes(skin)) {
          return { unlockedSkins: [...state.unlockedSkins, skin] };
        }
        return state;
      })
    }),
    {
      name: 'one-hand-typer-saga',
      partialize: (state) => ({
        gold: state.gold,
        inventory: state.inventory,
        dailyCheckIn: state.dailyCheckIn,
        levels: state.levels,
        unlockedSkins: state.unlockedSkins,
        activeSkin: state.activeSkin
      })
    }
  )
);
