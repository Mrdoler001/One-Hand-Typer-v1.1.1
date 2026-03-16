import React, { useState } from 'react';
import { AppConfig, Layer, Macro } from '../types';
import { Keyboard } from './Keyboard';

interface EditorProps {
  config: AppConfig;
  onSave: (newConfig: AppConfig) => void;
  onClose: () => void;
  t: (key: string) => string;
}

export const Editor: React.FC<EditorProps> = ({ config, onSave, onClose, t }) => {
  const [localConfig, setLocalConfig] = useState<AppConfig>(config);
  const [activeLayer, setActiveLayer] = useState<number>(0);
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [mappingValue, setMappingValue] = useState<string>('');

  const handleKeySelect = (code: string) => {
    setSelectedKey(code);
    const layer = localConfig.layers.find(l => l.id === activeLayer);
    // In the editor, `code` from Keyboard is actually the label. We need the physical code.
    // Wait, the Keyboard component `onKeySelect` passes the label. We need the physical code.
    // Let's change Keyboard to pass the code instead of the label.
  };

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(localConfig, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "layout.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const importedConfig = JSON.parse(event.target?.result as string);
          setLocalConfig(importedConfig);
        } catch (error) {
          alert('Invalid JSON file');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h2 className="text-2xl font-bold text-zinc-100">Advanced Keymap & Macro Editor</h2>
        <div className="flex flex-wrap gap-2">
          <label className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-sm font-medium transition-colors cursor-pointer flex items-center justify-center">
            Import JSON
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <button onClick={handleExport} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-sm font-medium transition-colors">
            Export JSON
          </button>
          <button onClick={() => onSave(localConfig)} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 rounded-lg text-sm font-medium transition-colors">
            Save & Apply
          </button>
          <button onClick={onClose} className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-sm font-medium transition-colors">
            Cancel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-zinc-200">Visual Configurator</h3>
              <div className="flex gap-2">
                {localConfig.layers.map(layer => (
                  <button
                    key={layer.id}
                    onClick={() => setActiveLayer(layer.id)}
                    className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                      activeLayer === layer.id ? 'bg-indigo-500 text-white' : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                    }`}
                  >
                    Layer {layer.id}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-sm text-zinc-500 mb-4">Click a key on the keyboard below to edit its mapping for the active layer.</p>
            {/* We need to update Keyboard to pass the physical code, not the label */}
            <Keyboard 
              config={localConfig} 
              activeLayer={activeLayer} 
              activeKeys={selectedKey ? [selectedKey] : []}
              onKeySelect={(code) => {
                setSelectedKey(code);
                const layer = localConfig.layers.find(l => l.id === activeLayer);
                setMappingValue(layer?.map[code] || '');
              }}
            />
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
            <h3 className="text-lg font-semibold text-zinc-200 mb-4">Edit Mapping</h3>
            {selectedKey ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Selected Key (Physical)</label>
                  <div className="px-3 py-2 bg-zinc-950 rounded-lg text-zinc-300 font-mono text-sm border border-zinc-800">
                    {selectedKey}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-1">Mapped Value</label>
                  <input
                    type="text"
                    value={mappingValue}
                    onChange={(e) => setMappingValue(e.target.value)}
                    placeholder="e.g., Enter, MO(1), [macro]"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                  />
                  <div className="flex flex-wrap gap-2 mt-3">
                    {['Enter', 'Space', 'Backspace', 'Shift', 'MO(1)'].map(k => (
                      <button
                        key={k}
                        onClick={() => setMappingValue(k)}
                        className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded text-xs font-mono transition-colors"
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-zinc-500 mt-2">
                    Leave empty to use default key. Use <code>MO(1)</code> for layers. Use <code>[label]</code> for macros.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setLocalConfig(prev => {
                      const newLayers = [...prev.layers];
                      const layerIndex = newLayers.findIndex(l => l.id === activeLayer);
                      if (layerIndex >= 0) {
                        const newMap = { ...newLayers[layerIndex].map };
                        if (mappingValue) {
                          newMap[selectedKey] = mappingValue;
                        } else {
                          delete newMap[selectedKey];
                        }
                        newLayers[layerIndex] = { ...newLayers[layerIndex], map: newMap };
                      }
                      return { ...prev, layers: newLayers };
                    });
                  }}
                  className="w-full px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Apply Mapping
                </button>
              </div>
            ) : (
              <p className="text-sm text-zinc-500 italic">Select a key on the keyboard to edit.</p>
            )}
          </div>

          <div className="bg-zinc-900 p-6 rounded-2xl border border-zinc-800">
            <h3 className="text-lg font-semibold text-zinc-200 mb-4">Macros</h3>
            <div className="space-y-4">
              {localConfig.macros.map((macro, idx) => (
                <div key={macro.id} className="flex gap-2">
                  <input
                    type="text"
                    value={macro.label}
                    onChange={(e) => {
                      const newMacros = [...localConfig.macros];
                      newMacros[idx].label = e.target.value;
                      setLocalConfig({ ...localConfig, macros: newMacros });
                    }}
                    placeholder="[label]"
                    className="w-1/3 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500"
                  />
                  <input
                    type="text"
                    value={macro.value}
                    onChange={(e) => {
                      const newMacros = [...localConfig.macros];
                      newMacros[idx].value = e.target.value;
                      setLocalConfig({ ...localConfig, macros: newMacros });
                    }}
                    placeholder="Output value"
                    className="flex-1 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={() => {
                      const newMacros = localConfig.macros.filter(m => m.id !== macro.id);
                      setLocalConfig({ ...localConfig, macros: newMacros });
                    }}
                    className="px-3 py-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-lg transition-colors"
                  >
                    ✕
                  </button>
                </div>
              ))}
              <button
                onClick={() => {
                  const newId = Math.max(0, ...localConfig.macros.map(m => m.id)) + 1;
                  setLocalConfig({
                    ...localConfig,
                    macros: [...localConfig.macros, { id: newId, label: `[macro${newId}]`, value: '' }]
                  });
                }}
                className="w-full px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-sm font-medium transition-colors"
              >
                + Add Macro
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
