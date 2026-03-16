export type Language = 'en' | 'vn';

export interface KeyMap {
  [keyCode: string]: string; // e.g., 'Backquote': 'Enter'
}

export interface Layer {
  id: number;
  map: KeyMap;
}

export interface Macro {
  id: number;
  label: string;
  value: string;
}

export interface Level {
  id: string | number;
  name: {
    en: string;
    vn: string;
  };
  warmup?: string;
  type: 'warmup' | 'isolation' | 'layer' | 'english' | 'vietnamese' | 'selective_random' | 'selective_words' | 'selective_vn_words' | 'selective_en_sentences';
}

export interface AppConfig {
  settings: {
    language: Language;
    hardcoreMode: boolean;
  };
  profile: string;
  layers: Layer[];
  levels: Level[];
  macros: Macro[];
}

export interface SessionLog {
  timestamp: number;
  levelId: number;
  accuracy: number;
  wpm: number;
  timeMs: number;
}

