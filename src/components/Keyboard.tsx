import React from 'react';
import { AppConfig } from '../types';
import { cn } from './TypingArea';

interface KeyboardProps {
  config: AppConfig;
  activeLayer: number;
  activeKeys: string[];
  selectedKeys?: string[];
  onKeySelect?: (code: string) => void;
}

const keyboardLayout = [
  ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal', 'Backspace'],
  ['Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
  ['CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote', 'Enter'],
  ['ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash', 'ShiftRight'],
  ['ControlLeft', 'MetaLeft', 'AltLeft', 'Space', 'AltRight', 'MetaRight', 'ContextMenu', 'ControlRight']
];

export const defaultKeyLabels: Record<string, string> = {
  'Backquote': '`', 'Digit1': '1', 'Digit2': '2', 'Digit3': '3', 'Digit4': '4', 'Digit5': '5', 'Digit6': '6', 'Digit7': '7', 'Digit8': '8', 'Digit9': '9', 'Digit0': '0', 'Minus': '-', 'Equal': '=', 'Backspace': 'Backspace',
  'Tab': 'Tab', 'KeyQ': 'Q', 'KeyW': 'W', 'KeyE': 'E', 'KeyR': 'R', 'KeyT': 'T', 'KeyY': 'Y', 'KeyU': 'U', 'KeyI': 'I', 'KeyO': 'O', 'KeyP': 'P', 'BracketLeft': '[', 'BracketRight': ']', 'Backslash': '\\',
  'CapsLock': 'Caps', 'KeyA': 'A', 'KeyS': 'S', 'KeyD': 'D', 'KeyF': 'F', 'KeyG': 'G', 'KeyH': 'H', 'KeyJ': 'J', 'KeyK': 'K', 'KeyL': 'L', 'Semicolon': ';', 'Quote': "'", 'Enter': 'Enter',
  'ShiftLeft': 'Shift', 'KeyZ': 'Z', 'KeyX': 'X', 'KeyC': 'C', 'KeyV': 'V', 'KeyB': 'B', 'KeyN': 'N', 'KeyM': 'M', 'Comma': ',', 'Period': '.', 'Slash': '/', 'ShiftRight': 'Shift',
  'ControlLeft': 'Ctrl', 'MetaLeft': 'Cmd', 'AltLeft': 'Alt', 'Space': 'Space', 'AltRight': 'Alt', 'MetaRight': 'Cmd', 'ContextMenu': 'Menu', 'ControlRight': 'Ctrl'
};

export const Keyboard: React.FC<KeyboardProps> = ({ config, activeLayer, activeKeys, selectedKeys = [], onKeySelect }) => {
  const getMappedLabel = (code: string) => {
    const layer = config.layers.find(l => l.id === activeLayer);
    if (layer && layer.map[code]) {
      return layer.map[code];
    }
    const baseLayer = config.layers.find(l => l.id === 0);
    if (baseLayer && baseLayer.map[code]) {
      return baseLayer.map[code];
    }
    return defaultKeyLabels[code] || code;
  };

  const getKeyWidthClass = (code: string) => {
    switch (code) {
      case 'Backspace': return 'w-24';
      case 'Tab': return 'w-20';
      case 'Backslash': return 'w-20';
      case 'CapsLock': return 'w-24';
      case 'Enter': return 'w-28';
      case 'ShiftLeft': return 'w-32';
      case 'ShiftRight': return 'w-32';
      case 'Space': return 'w-96';
      case 'ControlLeft':
      case 'ControlRight':
      case 'AltLeft':
      case 'AltRight':
      case 'MetaLeft':
      case 'MetaRight':
      case 'ContextMenu':
        return 'w-16';
      default: return 'w-14';
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto mt-8 p-6 bg-zinc-900 rounded-2xl shadow-2xl border border-zinc-800">
      <div className="flex flex-col gap-2">
        {keyboardLayout.map((row, rowIndex) => (
          <div key={rowIndex} className="flex justify-center gap-2">
            {row.map(code => {
              const label = getMappedLabel(code);
              const isLayerKey = label.startsWith('MO(');
              const isMapped = label !== defaultKeyLabels[code];
              const isActive = activeKeys.includes(code);
              const isSelected = selectedKeys.includes(label.toLowerCase());
              
              return (
                <div
                  key={code}
                  onClick={() => onKeySelect && onKeySelect(code)}
                  className={cn(
                    'h-14 flex items-center justify-center rounded-lg text-sm font-mono transition-all duration-100 border-b-4 select-none',
                    onKeySelect ? 'cursor-pointer hover:brightness-125' : '',
                    getKeyWidthClass(code),
                    isActive && 'translate-y-1 border-b-0 shadow-[0_0_15px_rgba(16,185,129,0.5)]',
                    isLayerKey 
                      ? (isActive ? 'bg-indigo-400 text-zinc-900' : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/50')
                      : isMapped && activeLayer !== 0
                        ? (isActive ? 'bg-emerald-400 text-zinc-900' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50')
                        : isSelected
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                          : (isActive ? 'bg-zinc-300 text-zinc-900' : 'bg-zinc-800 text-zinc-400 border-zinc-950')
                  )}
                >
                  {label}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};
