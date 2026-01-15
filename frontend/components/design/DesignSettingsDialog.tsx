'use client';

import { useState } from 'react';
import { X, Palette, Type, Settings, Hash, FileText, Plus, Minus, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  PresentationStyles,
  ColorPalette,
  FontSettings,
  FontSizeSettings,
  PageNumberConfig,
  HeaderFooterConfig,
  PRESET_COLOR_PALETTES,
  AVAILABLE_FONTS,
} from '@/lib/slideTypes';

interface DesignSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  styles: PresentationStyles;
  onStylesChange: (styles: PresentationStyles) => void;
}

type TabType = 'colors' | 'fonts' | 'settings';
type ColorSubTab = 'presets' | 'customize';
type FontSubTab = 'families' | 'sizes';
type SettingsSubTab = 'pageNumbers' | 'headerFooter';

export function DesignSettingsDialog({
  isOpen,
  onClose,
  styles,
  onStylesChange,
}: DesignSettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<TabType>('colors');
  const [colorSubTab, setColorSubTab] = useState<ColorSubTab>('presets');
  const [fontSubTab, setFontSubTab] = useState<FontSubTab>('families');
  const [settingsSubTab, setSettingsSubTab] = useState<SettingsSubTab>('pageNumbers');

  if (!isOpen) return null;

  const palette = styles.colorPalette;
  const fonts = styles.fonts;
  const sizes = styles.fontSizes;
  const pageNumbers = styles.pageNumbers;
  const headerFooter = styles.headerFooter;

  const updateColorPalette = (updates: Partial<ColorPalette>) => {
    onStylesChange({
      ...styles,
      colorPalette: { ...styles.colorPalette, ...updates, id: 'custom', name: 'Custom' },
    });
  };

  const selectPreset = (preset: ColorPalette) => {
    onStylesChange({
      ...styles,
      colorPalette: preset,
      defaultBackground: { type: 'solid', color: preset.background },
    });
  };

  const updateFonts = (updates: Partial<FontSettings>) => {
    onStylesChange({
      ...styles,
      fonts: { ...styles.fonts, ...updates },
    });
  };

  const updateFontSizes = (updates: Partial<FontSizeSettings>) => {
    onStylesChange({
      ...styles,
      fontSizes: { ...styles.fontSizes, ...updates },
    });
  };

  const updatePageNumbers = (updates: Partial<PageNumberConfig>) => {
    onStylesChange({
      ...styles,
      pageNumbers: { ...styles.pageNumbers, ...updates },
    });
  };

  const updateHeaderFooter = (updates: Partial<HeaderFooterConfig>) => {
    onStylesChange({
      ...styles,
      headerFooter: { ...styles.headerFooter, ...updates },
    });
  };

  const sansSerif = AVAILABLE_FONTS.filter(f => f.category === 'sans-serif');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-[1000px] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-900">Design Settings</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Main Tabs */}
        <div className="flex border-b">
          {[
            { id: 'colors' as TabType, label: 'Colors', icon: Palette },
            { id: 'fonts' as TabType, label: 'Typography', icon: Type },
            { id: 'settings' as TabType, label: 'Page Settings', icon: Settings },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-medium transition-all ${
                activeTab === id
                  ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                  : 'text-gray-500 hover:text-gray-700 bg-gray-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Left: Controls */}
          <div className="w-[450px] border-r overflow-y-auto">
            {/* Sub-tabs */}
            {activeTab === 'colors' && (
              <div className="flex border-b bg-gray-50">
                <button
                  onClick={() => setColorSubTab('presets')}
                  className={`flex-1 px-4 py-2.5 text-xs font-medium transition-all ${
                    colorSubTab === 'presets'
                      ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Preset Themes
                </button>
                <button
                  onClick={() => setColorSubTab('customize')}
                  className={`flex-1 px-4 py-2.5 text-xs font-medium transition-all ${
                    colorSubTab === 'customize'
                      ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Customize
                </button>
              </div>
            )}

            {activeTab === 'fonts' && (
              <div className="flex border-b bg-gray-50">
                <button
                  onClick={() => setFontSubTab('families')}
                  className={`flex-1 px-4 py-2.5 text-xs font-medium transition-all ${
                    fontSubTab === 'families'
                      ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Font Families
                </button>
                <button
                  onClick={() => setFontSubTab('sizes')}
                  className={`flex-1 px-4 py-2.5 text-xs font-medium transition-all ${
                    fontSubTab === 'sizes'
                      ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Font Sizes
                </button>
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="flex border-b bg-gray-50">
                <button
                  onClick={() => setSettingsSubTab('pageNumbers')}
                  className={`flex-1 px-4 py-2.5 text-xs font-medium transition-all ${
                    settingsSubTab === 'pageNumbers'
                      ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Page Numbers
                </button>
                <button
                  onClick={() => setSettingsSubTab('headerFooter')}
                  className={`flex-1 px-4 py-2.5 text-xs font-medium transition-all ${
                    settingsSubTab === 'headerFooter'
                      ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  Header & Footer
                </button>
              </div>
            )}

            {/* Tab Content */}
            <div className="p-5 space-y-4">
              {/* COLORS TAB */}
              {activeTab === 'colors' && colorSubTab === 'presets' && (
                <div className="space-y-3">
                  {PRESET_COLOR_PALETTES.map(preset => (
                    <button
                      key={preset.id}
                      onClick={() => selectPreset(preset)}
                      className={`w-full p-4 rounded-lg text-left transition-all ${
                        palette.id === preset.id
                          ? 'ring-2 ring-blue-500 ring-offset-2 border border-gray-300'
                          : 'border border-gray-300 hover:border-gray-400'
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
                            className="flex-1 h-8 rounded-md border border-gray-200"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {activeTab === 'colors' && colorSubTab === 'customize' && (
                <div className="space-y-4">
                  {[
                    { key: 'primary', label: 'Primary', desc: 'Main brand color' },
                    { key: 'secondary', label: 'Secondary', desc: 'Supporting color' },
                    { key: 'accent', label: 'Accent', desc: 'Highlights & CTAs' },
                    { key: 'background', label: 'Background', desc: 'Slide background' },
                    { key: 'surface', label: 'Surface', desc: 'Card backgrounds' },
                    { key: 'text', label: 'Text', desc: 'Primary text' },
                    { key: 'textSecondary', label: 'Secondary Text', desc: 'Muted text' },
                  ].map(({ key, label, desc }) => (
                    <div key={key} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div
                        className="w-12 h-12 rounded-lg border border-gray-300 cursor-pointer relative overflow-hidden"
                        style={{ backgroundColor: (palette as any)[key] }}
                      >
                        <input
                          type="color"
                          value={(palette as any)[key]}
                          onChange={(e) => updateColorPalette({ [key]: e.target.value })}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-sm">{label}</div>
                        <div className="text-xs text-gray-400">{desc}</div>
                      </div>
                      <div className="relative">
                        <Input
                          value={(palette as any)[key]}
                          onChange={(e) => updateColorPalette({ [key]: e.target.value })}
                          className={`w-24 h-9 font-mono text-xs border-2 ${
                            palette.id === 'custom' ? 'border-gray-900' : 'border-gray-300'
                          } rounded-lg`}
                        />
                      </div>
                    </div>
                  ))}

                  {/* Chart Colors */}
                  <div className="pt-2">
                    <Label className="text-sm font-medium">Chart Colors</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {palette.chartColors.map((color, index) => (
                        <div key={index} className="relative group">
                          <div
                            className="w-10 h-10 rounded-lg border border-gray-300 cursor-pointer relative overflow-hidden"
                            style={{ backgroundColor: color }}
                          >
                            <input
                              type="color"
                              value={color}
                              onChange={(e) => {
                                const newColors = [...palette.chartColors];
                                newColors[index] = e.target.value;
                                updateColorPalette({ chartColors: newColors });
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                          </div>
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

              {/* FONTS TAB */}
              {activeTab === 'fonts' && fontSubTab === 'families' && (
                <div className="space-y-6">
                  {/* Heading Font */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                        <span className="text-gray-700 font-bold text-sm">H</span>
                      </div>
                      <div>
                        <div className="font-medium text-sm">Heading Font</div>
                        <div className="text-xs text-gray-400">Titles & headings</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {sansSerif.slice(0, 6).map(font => (
                        <button
                          key={font.family}
                          onClick={() => updateFonts({ heading: { family: font.family, fallback: font.fallback } })}
                          className={`p-3 rounded-lg text-left transition-all ${
                            fonts.heading.family === font.family
                              ? 'ring-2 ring-blue-500 ring-offset-2 border border-gray-300'
                              : 'border border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          <span className="text-lg font-semibold block truncate" style={{ fontFamily: font.family }}>
                            Aa
                          </span>
                          <span className="text-xs text-gray-500">{font.family}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Body Font */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                        <span className="text-gray-700 font-medium text-sm">B</span>
                      </div>
                      <div>
                        <div className="font-medium text-sm">Body Font</div>
                        <div className="text-xs text-gray-400">Paragraphs & content</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {sansSerif.slice(0, 6).map(font => (
                        <button
                          key={font.family}
                          onClick={() => updateFonts({ body: { family: font.family, fallback: font.fallback } })}
                          className={`p-3 rounded-lg text-left transition-all ${
                            fonts.body.family === font.family
                              ? 'ring-2 ring-blue-500 ring-offset-2 border border-gray-300'
                              : 'border border-gray-300 hover:border-gray-400'
                          }`}
                        >
                          <span className="text-base block truncate" style={{ fontFamily: font.family }}>
                            Sample
                          </span>
                          <span className="text-xs text-gray-500">{font.family}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Caption Font */}
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center">
                        <span className="text-gray-700 text-xs font-medium">C</span>
                      </div>
                      <div>
                        <div className="font-medium text-sm">Caption Font</div>
                        <div className="text-xs text-gray-400">Labels & footnotes</div>
                      </div>
                    </div>
                    <Select
                      value={fonts.caption.family}
                      onValueChange={(value) => {
                        const font = AVAILABLE_FONTS.find(f => f.family === value);
                        if (font) updateFonts({ caption: { family: font.family, fallback: font.fallback } });
                      }}
                    >
                      <SelectTrigger className="bg-white border-gray-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        {AVAILABLE_FONTS.map(font => (
                          <SelectItem key={font.family} value={font.family}>
                            <span style={{ fontFamily: font.family }}>{font.family}</span>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {activeTab === 'fonts' && fontSubTab === 'sizes' && (
                <div className="space-y-3">
                  {[
                    { key: 'title', label: 'Title', min: 48, max: 120 },
                    { key: 'subtitle', label: 'Subtitle', min: 24, max: 60 },
                    { key: 'heading1', label: 'Heading 1', min: 32, max: 72 },
                    { key: 'heading2', label: 'Heading 2', min: 24, max: 56 },
                    { key: 'heading3', label: 'Heading 3', min: 20, max: 44 },
                    { key: 'body', label: 'Body', min: 14, max: 32 },
                    { key: 'caption', label: 'Caption', min: 10, max: 24 },
                    { key: 'footnote', label: 'Footnote', min: 8, max: 18 },
                  ].map(({ key, label, min, max }) => (
                    <div key={key} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <span className="text-sm font-medium w-24">{label}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => updateFontSizes({ [key]: Math.max(min, (sizes as any)[key] - 2) })}
                      >
                        <Minus className="h-3 w-3" />
                      </Button>
                      <Input
                        type="number"
                        value={(sizes as any)[key]}
                        onChange={(e) => updateFontSizes({ [key]: parseInt(e.target.value) || min })}
                        className="w-20 h-8 text-center"
                        min={min}
                        max={max}
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => updateFontSizes({ [key]: Math.min(max, (sizes as any)[key] + 2) })}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                      <span className="text-xs text-gray-400">px</span>
                    </div>
                  ))}
                </div>
              )}

              {/* SETTINGS TAB */}
              {activeTab === 'settings' && settingsSubTab === 'pageNumbers' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center">
                        <Hash className="h-5 w-5 text-gray-700" />
                      </div>
                      <div>
                        <div className="font-medium">Page Numbers</div>
                        <div className="text-xs text-gray-500">Show slide numbers</div>
                      </div>
                    </div>
                    <Switch
                      checked={pageNumbers.enabled}
                      onCheckedChange={(checked) => updatePageNumbers({ enabled: checked })}
                    />
                  </div>

                  {pageNumbers.enabled && (
                    <>
                      <div>
                        <Label className="text-sm font-medium">Position</Label>
                        <div className="grid grid-cols-3 gap-2 mt-2">
                          {[
                            { value: 'bottom-left', label: 'Bottom Left' },
                            { value: 'bottom-center', label: 'Bottom Center' },
                            { value: 'bottom-right', label: 'Bottom Right' },
                            { value: 'top-left', label: 'Top Left' },
                            { value: 'top-center', label: 'Top Center' },
                            { value: 'top-right', label: 'Top Right' },
                          ].map(({ value, label }) => (
                            <button
                              key={value}
                              onClick={() => updatePageNumbers({ position: value as PageNumberConfig['position'] })}
                              className={`p-2 text-xs rounded-lg transition-all ${
                                pageNumbers.position === value
                                  ? 'ring-2 ring-blue-500 ring-offset-1 border border-gray-300'
                                  : 'border border-gray-300 hover:border-gray-400'
                              }`}
                            >
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label className="text-sm font-medium">Format</Label>
                        <Select
                          value={pageNumbers.format}
                          onValueChange={(value) => updatePageNumbers({ format: value as PageNumberConfig['format'] })}
                        >
                          <SelectTrigger className="bg-white mt-2 border-gray-300">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-white">
                            <SelectItem value="number">1, 2, 3...</SelectItem>
                            <SelectItem value="number-total">1 / 10, 2 / 10...</SelectItem>
                            <SelectItem value="roman">I, II, III...</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="flex gap-4">
                        <div className="flex-1">
                          <Label className="text-sm font-medium">Start From</Label>
                          <Input
                            type="number"
                            value={pageNumbers.startFrom}
                            onChange={(e) => updatePageNumbers({ startFrom: parseInt(e.target.value) || 1 })}
                            className="mt-2"
                            min={1}
                          />
                        </div>
                        <div className="flex-1">
                          <Label className="text-sm font-medium">Font Size</Label>
                          <Input
                            type="number"
                            value={pageNumbers.fontSize}
                            onChange={(e) => updatePageNumbers({ fontSize: parseInt(e.target.value) || 12 })}
                            className="mt-2"
                            min={8}
                            max={24}
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Skip title slides</Label>
                        <Switch
                          checked={pageNumbers.excludeFirst}
                          onCheckedChange={(checked) => updatePageNumbers({ excludeFirst: checked })}
                        />
                      </div>
                    </>
                  )}
                </div>
              )}

              {activeTab === 'settings' && settingsSubTab === 'headerFooter' && (
                <div className="space-y-5">
                  {/* Footer */}
                  <div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-gray-700" />
                        </div>
                        <div>
                          <div className="font-medium">Footer</div>
                          <div className="text-xs text-gray-500">Bottom of each slide</div>
                        </div>
                      </div>
                      <Switch
                        checked={headerFooter.footer?.enabled || false}
                        onCheckedChange={(checked) => updateHeaderFooter({
                          footer: { ...headerFooter.footer!, enabled: checked }
                        })}
                      />
                    </div>

                    {headerFooter.footer?.enabled && (
                      <div className="space-y-3 pl-4 border-l-2 border-gray-300">
                        <div>
                          <Label className="text-xs text-gray-500">Left Text</Label>
                          <Input
                            value={headerFooter.footer?.left || ''}
                            onChange={(e) => updateHeaderFooter({
                              footer: { ...headerFooter.footer!, left: e.target.value }
                            })}
                            placeholder="Company Name"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Center Text</Label>
                          <Input
                            value={headerFooter.footer?.center || ''}
                            onChange={(e) => updateHeaderFooter({
                              footer: { ...headerFooter.footer!, center: e.target.value }
                            })}
                            placeholder="Confidential"
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Right Text</Label>
                          <Input
                            value={headerFooter.footer?.right || ''}
                            onChange={(e) => updateHeaderFooter({
                              footer: { ...headerFooter.footer!, right: e.target.value }
                            })}
                            placeholder="January 2025"
                            className="mt-1"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Header */}
                  <div>
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gray-200 flex items-center justify-center">
                          <FileText className="h-5 w-5 text-gray-700" />
                        </div>
                        <div>
                          <div className="font-medium">Header</div>
                          <div className="text-xs text-gray-500">Top of each slide</div>
                        </div>
                      </div>
                      <Switch
                        checked={headerFooter.header?.enabled || false}
                        onCheckedChange={(checked) => updateHeaderFooter({
                          header: { ...headerFooter.header!, enabled: checked }
                        })}
                      />
                    </div>

                    {headerFooter.header?.enabled && (
                      <div className="space-y-3 pl-4 border-l-2 border-gray-300">
                        <div>
                          <Label className="text-xs text-gray-500">Left Text</Label>
                          <Input
                            value={headerFooter.header?.left || ''}
                            onChange={(e) => updateHeaderFooter({
                              header: { ...headerFooter.header!, left: e.target.value }
                            })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Center Text</Label>
                          <Input
                            value={headerFooter.header?.center || ''}
                            onChange={(e) => updateHeaderFooter({
                              header: { ...headerFooter.header!, center: e.target.value }
                            })}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Right Text</Label>
                          <Input
                            value={headerFooter.header?.right || ''}
                            onChange={(e) => updateHeaderFooter({
                              header: { ...headerFooter.header!, right: e.target.value }
                            })}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Unified Slide Preview */}
          <div className="flex-1 bg-gray-100 p-6 flex items-center justify-center">
            <div className="w-full max-w-lg">
              <div className="text-xs text-gray-500 mb-2 text-center">Live Preview</div>
              {/* Slide Preview */}
              <div 
                className="aspect-video rounded-lg shadow-xl overflow-hidden relative"
                style={{ backgroundColor: palette.background }}
              >
                {/* Header */}
                {headerFooter.header?.enabled && (
                  <div 
                    className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-2"
                    style={{ 
                      fontSize: 10,
                      color: palette.textSecondary,
                    }}
                  >
                    <span>{headerFooter.header.left || ''}</span>
                    <span>{headerFooter.header.center || ''}</span>
                    <span>{headerFooter.header.right || ''}</span>
                  </div>
                )}

                {/* Accent bar */}
                <div 
                  className="h-1"
                  style={{ backgroundColor: palette.primary }}
                />
                
                <div className="p-6 h-full flex flex-col">
                  {/* Title */}
                  <h3 
                    className="font-bold mb-1"
                    style={{ 
                      fontFamily: fonts.heading.family,
                      fontSize: sizes.title * 0.3,
                      color: palette.text,
                    }}
                  >
                    Quarterly Results
                  </h3>
                  <p 
                    className="mb-4"
                    style={{ 
                      fontFamily: fonts.heading.family,
                      fontSize: sizes.subtitle * 0.35,
                      color: palette.textSecondary,
                    }}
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
                        <div 
                          className="text-xs"
                          style={{ 
                            fontFamily: fonts.caption.family,
                            color: palette.textSecondary,
                          }}
                        >
                          Revenue
                        </div>
                        <div 
                          className="text-lg font-bold"
                          style={{ 
                            fontFamily: fonts.heading.family,
                            color: palette.primary,
                          }}
                        >
                          $2.4M
                        </div>
                      </div>
                      <div 
                        className="p-3 rounded-lg"
                        style={{ backgroundColor: palette.surface }}
                      >
                        <div 
                          className="text-xs"
                          style={{ 
                            fontFamily: fonts.caption.family,
                            color: palette.textSecondary,
                          }}
                        >
                          Growth
                        </div>
                        <div 
                          className="text-lg font-bold"
                          style={{ 
                            fontFamily: fonts.heading.family,
                            color: palette.secondary,
                          }}
                        >
                          +24%
                        </div>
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
                            height: `${30 + (i * 15)}%`,
                          }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Footer area */}
                  {headerFooter.footer?.enabled && (
                    <div 
                      className="flex items-center justify-between mt-3 pt-2 border-t"
                      style={{ 
                        borderColor: palette.surface,
                        fontSize: 9,
                        color: palette.textSecondary,
                      }}
                    >
                      <span>{headerFooter.footer.left || ''}</span>
                      <span>{headerFooter.footer.center || ''}</span>
                      <span>{headerFooter.footer.right || ''}</span>
                    </div>
                  )}
                </div>

                {/* Page Number */}
                {pageNumbers.enabled && (
                  <div 
                    className={`absolute ${
                      pageNumbers.position.includes('bottom') ? 'bottom-2' : 'top-2'
                    } ${
                      pageNumbers.position.includes('left') ? 'left-4' : 
                      pageNumbers.position.includes('right') ? 'right-4' : 'left-1/2 -translate-x-1/2'
                    }`}
                    style={{ 
                      fontSize: pageNumbers.fontSize * 0.7,
                      color: pageNumbers.color,
                    }}
                  >
                    {pageNumbers.format === 'number' && pageNumbers.startFrom}
                    {pageNumbers.format === 'number-total' && `${pageNumbers.startFrom} / 10`}
                    {pageNumbers.format === 'roman' && 'I'}
                  </div>
                )}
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
            {palette.name} theme · {fonts.heading.family} / {fonts.body.family}
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={onClose} className="gap-2">
              <X className="h-4 w-4" />
              Cancel
            </Button>
            <button 
              onClick={onClose}
              className="flex items-center gap-2 text-sm font-medium text-gray-700 hover:text-gray-900"
            >
              <Save className="h-4 w-4" />
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
