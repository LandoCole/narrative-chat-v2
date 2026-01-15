'use client';

import { useState } from 'react';
import { X, Check, Plus, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  PresentationStyles,
  ColorPalette,
  PRESET_COLOR_PALETTES,
} from '@/lib/slideTypes';

interface ColorPaletteDialogProps {
  isOpen: boolean;
  onClose: () => void;
  styles: PresentationStyles;
  onStylesChange: (styles: PresentationStyles) => void;
}

export function ColorPaletteDialog({
  isOpen,
  onClose,
  styles,
  onStylesChange,
}: ColorPaletteDialogProps) {
  const [activeTab, setActiveTab] = useState<'presets' | 'customize'>('presets');

  if (!isOpen) return null;

  const updateColorPalette = (updates: Partial<ColorPalette>) => {
    onStylesChange({
      ...styles,
      colorPalette: { ...styles.colorPalette, ...updates, id: 'custom', name: 'Custom' },
    });
  };

  const selectPreset = (palette: ColorPalette) => {
    onStylesChange({
      ...styles,
      colorPalette: palette,
      defaultBackground: {
        type: 'solid',
        color: palette.background,
      },
    });
  };

  const palette = styles.colorPalette;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-[900px] max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Palette className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Color Palette</h2>
              <p className="text-xs text-gray-400">Design your presentation's color scheme</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b bg-gray-50">
          <button
            onClick={() => setActiveTab('presets')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all ${
              activeTab === 'presets'
                ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Preset Themes
          </button>
          <button
            onClick={() => setActiveTab('customize')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all ${
              activeTab === 'customize'
                ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Customize Colors
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Left: Controls */}
          <div className="w-[400px] border-r overflow-y-auto p-5 space-y-5">
            {activeTab === 'presets' ? (
              <div className="space-y-3">
                {PRESET_COLOR_PALETTES.map(preset => (
                  <button
                    key={preset.id}
                    onClick={() => selectPreset(preset)}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left group ${
                      palette.id === preset.id
                        ? 'border-gray-900 bg-gray-50 shadow-md'
                        : 'border-gray-200 hover:border-gray-400 hover:shadow-sm'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-medium text-gray-800">{preset.name}</span>
                      {palette.id === preset.id && (
                        <div className="bg-gray-900 text-white text-xs px-2 py-0.5 rounded-full">
                          Active
                        </div>
                      )}
                    </div>
                    <div className="flex gap-1.5">
                      {[preset.primary, preset.secondary, preset.accent, preset.background, preset.text].map((color, i) => (
                        <div
                          key={i}
                          className="flex-1 h-8 rounded-md shadow-inner transition-transform group-hover:scale-105"
                          style={{ backgroundColor: color }}
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {/* Main Colors */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Main Colors</h4>
                  <div className="space-y-3">
                    {[
                      { key: 'primary', label: 'Primary', desc: 'Main brand color' },
                      { key: 'secondary', label: 'Secondary', desc: 'Supporting color' },
                      { key: 'accent', label: 'Accent', desc: 'Highlights & CTAs' },
                    ].map(({ key, label, desc }) => (
                      <div key={key} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <input
                          type="color"
                          value={(palette as any)[key]}
                          onChange={(e) => updateColorPalette({ [key]: e.target.value })}
                          className="w-12 h-12 rounded-lg border-2 border-white shadow-md cursor-pointer"
                        />
                        <div className="flex-1">
                          <div className="font-medium text-sm">{label}</div>
                          <div className="text-xs text-gray-400">{desc}</div>
                        </div>
                        <Input
                          value={(palette as any)[key]}
                          onChange={(e) => updateColorPalette({ [key]: e.target.value })}
                          className="w-24 h-8 font-mono text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Background & Text */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Background & Text</h4>
                  <div className="space-y-3">
                    {[
                      { key: 'background', label: 'Background' },
                      { key: 'surface', label: 'Surface' },
                      { key: 'text', label: 'Text' },
                      { key: 'textSecondary', label: 'Secondary Text' },
                    ].map(({ key, label }) => (
                      <div key={key} className="flex items-center gap-3">
                        <input
                          type="color"
                          value={(palette as any)[key]}
                          onChange={(e) => updateColorPalette({ [key]: e.target.value })}
                          className="w-10 h-10 rounded-lg border cursor-pointer"
                        />
                        <span className="text-sm flex-1">{label}</span>
                        <Input
                          value={(palette as any)[key]}
                          onChange={(e) => updateColorPalette({ [key]: e.target.value })}
                          className="w-24 h-8 font-mono text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Chart Colors */}
                <div>
                  <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Chart Colors</h4>
                  <div className="flex flex-wrap gap-2">
                    {palette.chartColors.map((color, index) => (
                      <div key={index} className="relative group">
                        <input
                          type="color"
                          value={color}
                          onChange={(e) => {
                            const newColors = [...palette.chartColors];
                            newColors[index] = e.target.value;
                            updateColorPalette({ chartColors: newColors });
                          }}
                          className="w-10 h-10 rounded-lg border cursor-pointer"
                        />
                        <button
                          onClick={() => {
                            const newColors = palette.chartColors.filter((_, i) => i !== index);
                            updateColorPalette({ chartColors: newColors });
                          }}
                          className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                    <button
                      onClick={() => updateColorPalette({ chartColors: [...palette.chartColors, '#888888'] })}
                      className="w-10 h-10 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center text-gray-400 hover:border-gray-500 hover:text-gray-600 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right: Slide Preview */}
          <div className="flex-1 bg-gray-100 p-6 flex items-center justify-center">
            <div className="w-full max-w-md">
              <div className="text-xs text-gray-500 mb-2 text-center">Live Preview</div>
              {/* Slide Preview */}
              <div 
                className="aspect-video rounded-lg shadow-xl overflow-hidden"
                style={{ backgroundColor: palette.background }}
              >
                {/* Title bar accent */}
                <div 
                  className="h-1"
                  style={{ background: `linear-gradient(to right, ${palette.primary}, ${palette.secondary})` }}
                />
                
                <div className="p-6 h-full flex flex-col">
                  {/* Title */}
                  <h3 
                    className="text-xl font-bold mb-1"
                    style={{ color: palette.text }}
                  >
                    Quarterly Results
                  </h3>
                  <p 
                    className="text-xs mb-4"
                    style={{ color: palette.textSecondary }}
                  >
                    Financial performance overview for Q4 2024
                  </p>

                  {/* Content area */}
                  <div className="flex-1 flex gap-4">
                    {/* Left: Stats */}
                    <div className="flex-1 space-y-2">
                      <div 
                        className="p-3 rounded-lg"
                        style={{ backgroundColor: palette.surface }}
                      >
                        <div className="text-xs" style={{ color: palette.textSecondary }}>Revenue</div>
                        <div className="text-lg font-bold" style={{ color: palette.primary }}>$2.4M</div>
                      </div>
                      <div 
                        className="p-3 rounded-lg"
                        style={{ backgroundColor: palette.surface }}
                      >
                        <div className="text-xs" style={{ color: palette.textSecondary }}>Growth</div>
                        <div className="text-lg font-bold" style={{ color: palette.secondary }}>+24%</div>
                      </div>
                    </div>

                    {/* Right: Mini chart */}
                    <div className="flex-1 flex items-end gap-1 pb-2">
                      {palette.chartColors.slice(0, 5).map((color, i) => (
                        <div
                          key={i}
                          className="flex-1 rounded-t transition-all"
                          style={{ 
                            backgroundColor: color,
                            height: `${30 + Math.random() * 60}%`,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-3 pt-2 border-t" style={{ borderColor: palette.surface }}>
                    <div 
                      className="text-[10px]"
                      style={{ color: palette.textSecondary }}
                    >
                      Company Name
                    </div>
                    <div 
                      className="px-2 py-0.5 rounded text-[10px] text-white"
                      style={{ backgroundColor: palette.accent }}
                    >
                      Confidential
                    </div>
                  </div>
                </div>
              </div>

              {/* Color swatches */}
              <div className="flex justify-center gap-2 mt-4">
                {[palette.primary, palette.secondary, palette.accent, palette.background, palette.text].map((color, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full shadow-md border-2 border-white"
                    style={{ backgroundColor: color }}
                    title={['Primary', 'Secondary', 'Accent', 'Background', 'Text'][i]}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
          <div className="text-xs text-gray-500">
            {palette.id === 'custom' ? 'Custom palette' : `${palette.name} theme`}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" onClick={onClose} className="bg-gray-900 hover:bg-gray-800 text-white">
              Apply Colors
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
