import { AppConfig } from '../types';

export const defaultConfig: AppConfig = {
  settings: { language: 'en', hardcoreMode: false },
  profile: 'Left_Hand_Pro',
  layers: [
    {
      id: 0,
      map: {
        // Base layer mapping (e.g., standard QWERTY left hand)
        // We can map Space to something else, or keep it.
        // Let's assume standard QWERTY for now, but allow overriding.
        'Backquote': 'Enter',
        'Tab': 'Backspace',
        'CapsLock': 'MO(1)', // Momentary switch to Layer 1
      }
    },
    {
      id: 1,
      map: {
        // Layer 1: Right hand keys mapped to left hand
        'KeyQ': 'y',
        'KeyW': 'u',
        'KeyE': 'i',
        'KeyR': 'o',
        'KeyT': 'p',
        'KeyA': 'h',
        'KeyS': 'j',
        'KeyD': 'k',
        'KeyF': 'l',
        'KeyG': ';',
        'KeyZ': 'n',
        'KeyX': 'm',
        'KeyC': ',',
        'KeyV': '.',
        'KeyB': '/',
      }
    }
  ],
  levels: [
    { id: 0, name: { en: 'Finger Warm-up', vn: 'Khởi động ngón tay' }, type: 'warmup', warmup: '1qaz 2wsx 3edc 4rfv 5tgb' },
    { id: 1, name: { en: 'Level 1: Finger Isolation', vn: 'Cấp 1: Phân lập ngón tay' }, type: 'isolation' },
    { id: 2, name: { en: 'Level 2: Layer Mastery', vn: 'Cấp 2: Làm chủ Layer' }, type: 'layer' },
    { id: 3, name: { en: 'Level 3: English', vn: 'Cấp 3: Tiếng Anh' }, type: 'english' },
    { id: 4, name: { en: 'Level 4: Vietnamese', vn: 'Cấp 4: Tiếng Việt' }, type: 'vietnamese' }
  ],
  macros: [
    { id: 1, label: '[enter]', value: 'Enter' }
  ]
};
