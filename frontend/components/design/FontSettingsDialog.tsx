'use client';

import { useState } from 'react';
import { X, Type, Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  PresentationStyles,
  FontSettings,
  FontSizeSettings,
  AVAILABLE_FONTS,
} from '@/lib/slideTypes';

interface FontSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  styles: PresentationStyles;
  onStylesChange: (styles: PresentationStyles) => void;
}

export function FontSettingsDialog({
  isOpen,
  onClose,
  styles,
  onStylesChange,
}: FontSettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<'families' | 'sizes'>('families');

  if (!isOpen) return null;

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

  const fonts = styles.fonts;
  const sizes = styles.fontSizes;

  const sansSerif = AVAILABLE_FONTS.filter(f => f.category === 'sans-serif');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-[900px] max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Type className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Typography</h2>
              <p className="text-xs text-gray-400">Configure fonts and sizes for your presentation</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b bg-gray-50">
          <button
            onClick={() => setActiveTab('families')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all ${
              activeTab === 'families'
                ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Font Families
          </button>
          <button
            onClick={() => setActiveTab('sizes')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all ${
              activeTab === 'sizes'
                ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Font Sizes
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Left: Controls */}
          <div className="w-[400px] border-r overflow-y-auto p-5 space-y-5">
            {activeTab === 'families' ? (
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
                        className={`p-3 rounded-lg border-2 text-left transition-all ${
                          fonts.heading.family === font.family
                            ? 'border-gray-900 bg-gray-50'
                            : 'border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        <span 
                          className="text-lg font-semibold block truncate"
                          style={{ fontFamily: font.family }}
                        >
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
                        className={`p-3 rounded-lg border-2 text-left transition-all ${
                          fonts.body.family === font.family
                            ? 'border-gray-900 bg-gray-50'
                            : 'border-gray-200 hover:border-gray-400'
                        }`}
                      >
                        <span 
                          className="text-base block truncate"
                          style={{ fontFamily: font.family }}
                        >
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
                    <SelectTrigger className="bg-white">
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
            ) : (
              <div className="space-y-3">
                {/* Font size controls */}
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
          </div>

          {/* Right: Slide Preview */}
          <div className="flex-1 bg-gray-100 p-6 flex items-center justify-center">
            <div className="w-full max-w-md">
              <div className="text-xs text-gray-500 mb-2 text-center">Live Preview</div>
              {/* Slide Preview */}
              <div className="aspect-video rounded-lg shadow-xl overflow-hidden bg-white">
                <div className="h-1 bg-gray-900" />
                <div className="p-6 h-full flex flex-col">
                  <h3 
                    className="font-bold mb-1"
                    style={{ 
                      fontFamily: fonts.heading.family,
                      fontSize: sizes.title * 0.35,
                    }}
                  >
                    Presentation Title
                  </h3>
                  <p 
                    className="text-gray-500 mb-4"
                    style={{ 
                      fontFamily: fonts.heading.family,
                      fontSize: sizes.subtitle * 0.4,
                    }}
                  >
                    Subtitle goes here
                  </p>
                  <div className="flex-1">
                    <h4 
                      className="font-semibold mb-2"
                      style={{ 
                        fontFamily: fonts.heading.family,
                        fontSize: sizes.heading1 * 0.4,
                      }}
                    >
                      Section Heading
                    </h4>
                    <p 
                      className="text-gray-700 mb-3"
                      style={{ 
                        fontFamily: fonts.body.family,
                        fontSize: sizes.body * 0.8,
                      }}
                    >
                      Body text appears like this. It is used for main content and paragraphs throughout your slides.
                    </p>
                    <p 
                      className="text-gray-500"
                      style={{ 
                        fontFamily: fonts.caption.family,
                        fontSize: sizes.caption * 0.9,
                      }}
                    >
                      Caption text for details
                    </p>
                  </div>
                  <div 
                    className="text-gray-400 pt-2 border-t"
                    style={{ 
                      fontFamily: fonts.caption.family,
                      fontSize: sizes.footnote,
                    }}
                  >
                    Footnote · Page 1
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
          <div className="text-xs text-gray-500">
            Heading: {fonts.heading.family} · Body: {fonts.body.family}
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" onClick={onClose} className="bg-gray-900 hover:bg-gray-800 text-white">
              Apply Typography
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
