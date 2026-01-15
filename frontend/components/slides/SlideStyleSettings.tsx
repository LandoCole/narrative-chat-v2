'use client';

import { useState } from 'react';
import { X, Type, Palette, Layout, Image, Hash, Settings2, Plus, Trash2, Check, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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
  BackgroundConfig,
  SlideTemplate,
  FontSettings,
  FontSizeSettings,
  PageNumberConfig,
  PRESET_COLOR_PALETTES,
  AVAILABLE_FONTS,
  createDefaultPresentationStyles,
} from '@/lib/slideTypes';

interface SlideStyleSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  styles: PresentationStyles;
  onStylesChange: (styles: PresentationStyles) => void;
}

export function SlideStyleSettings({
  isOpen,
  onClose,
  styles,
  onStylesChange,
}: SlideStyleSettingsProps) {
  const [activeTab, setActiveTab] = useState('fonts');

  if (!isOpen) return null;

  const updateFonts = (fonts: Partial<FontSettings>) => {
    onStylesChange({
      ...styles,
      fonts: { ...styles.fonts, ...fonts },
    });
  };

  const updateFontSizes = (fontSizes: Partial<FontSizeSettings>) => {
    onStylesChange({
      ...styles,
      fontSizes: { ...styles.fontSizes, ...fontSizes },
    });
  };

  const updateColorPalette = (palette: ColorPalette) => {
    onStylesChange({
      ...styles,
      colorPalette: palette,
      defaultBackground: {
        type: 'solid',
        color: palette.background,
      },
    });
  };

  const updateBackground = (background: BackgroundConfig) => {
    onStylesChange({
      ...styles,
      defaultBackground: background,
    });
  };

  const updatePageNumbers = (pageNumbers: Partial<PageNumberConfig>) => {
    onStylesChange({
      ...styles,
      pageNumbers: { ...styles.pageNumbers, ...pageNumbers },
    });
  };

  const updateTemplate = (templateId: string, updates: Partial<SlideTemplate>) => {
    onStylesChange({
      ...styles,
      templates: styles.templates.map(t =>
        t.id === templateId ? { ...t, ...updates } : t
      ),
    });
  };

  const setDefaultTemplate = (templateId: string) => {
    onStylesChange({
      ...styles,
      defaultTemplateId: templateId,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl w-[900px] max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div className="flex items-center gap-3">
            <Settings2 className="h-5 w-5 text-gray-600" />
            <h2 className="text-lg font-semibold">Presentation Styles</h2>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="h-full flex flex-col">
            <TabsList className="px-6 py-2 border-b justify-start gap-1 bg-gray-50 rounded-none">
              <TabsTrigger value="fonts" className="flex items-center gap-2">
                <Type className="h-4 w-4" /> Fonts
              </TabsTrigger>
              <TabsTrigger value="colors" className="flex items-center gap-2">
                <Palette className="h-4 w-4" /> Colors
              </TabsTrigger>
              <TabsTrigger value="backgrounds" className="flex items-center gap-2">
                <Image className="h-4 w-4" /> Backgrounds
              </TabsTrigger>
              <TabsTrigger value="templates" className="flex items-center gap-2">
                <Layout className="h-4 w-4" /> Templates
              </TabsTrigger>
              <TabsTrigger value="pagenumbers" className="flex items-center gap-2">
                <Hash className="h-4 w-4" /> Page Numbers
              </TabsTrigger>
            </TabsList>

            <div className="flex-1 overflow-y-auto p-6">
              {/* Fonts Tab */}
              <TabsContent value="fonts" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-sm font-medium mb-4">Font Families</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">Headings</Label>
                      <Select
                        value={styles.fonts.heading.family}
                        onValueChange={(value) => {
                          const font = AVAILABLE_FONTS.find(f => f.family === value);
                          if (font) {
                            updateFonts({
                              heading: { family: font.family, fallback: font.fallback },
                            });
                          }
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
                    <div>
                      <Label className="text-xs text-gray-500">Body Text</Label>
                      <Select
                        value={styles.fonts.body.family}
                        onValueChange={(value) => {
                          const font = AVAILABLE_FONTS.find(f => f.family === value);
                          if (font) {
                            updateFonts({
                              body: { family: font.family, fallback: font.fallback },
                            });
                          }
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
                    <div>
                      <Label className="text-xs text-gray-500">Captions</Label>
                      <Select
                        value={styles.fonts.caption.family}
                        onValueChange={(value) => {
                          const font = AVAILABLE_FONTS.find(f => f.family === value);
                          if (font) {
                            updateFonts({
                              caption: { family: font.family, fallback: font.fallback },
                            });
                          }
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
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-4">Font Sizes (px)</h3>
                  <div className="grid grid-cols-4 gap-4">
                    {Object.entries(styles.fontSizes).map(([key, value]) => (
                      <div key={key}>
                        <Label className="text-xs text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</Label>
                        <Input
                          type="number"
                          value={value}
                          onChange={(e) => updateFontSizes({ [key]: parseInt(e.target.value) || 0 })}
                          className="h-9"
                          min={8}
                          max={200}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Font Preview */}
                <div className="border rounded-lg p-4 bg-gray-50">
                  <h4 className="text-xs text-gray-500 mb-3">Preview</h4>
                  <div className="space-y-2 bg-white p-4 rounded border">
                    <p style={{ fontFamily: styles.fonts.heading.family, fontSize: styles.fontSizes.title * 0.5 }} className="font-bold">
                      Title Text
                    </p>
                    <p style={{ fontFamily: styles.fonts.heading.family, fontSize: styles.fontSizes.heading1 * 0.5 }} className="font-semibold">
                      Heading 1
                    </p>
                    <p style={{ fontFamily: styles.fonts.body.family, fontSize: styles.fontSizes.body }}>
                      Body text looks like this. It's used for paragraphs and general content.
                    </p>
                    <p style={{ fontFamily: styles.fonts.caption.family, fontSize: styles.fontSizes.caption }} className="text-gray-500">
                      Caption text for smaller details
                    </p>
                  </div>
                </div>
              </TabsContent>

              {/* Colors Tab */}
              <TabsContent value="colors" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-sm font-medium mb-4">Color Palettes</h3>
                  <div className="grid grid-cols-3 gap-3">
                    {PRESET_COLOR_PALETTES.map(palette => (
                      <button
                        key={palette.id}
                        onClick={() => updateColorPalette(palette)}
                        className={`p-3 rounded-lg border-2 transition-all text-left ${
                          styles.colorPalette.id === palette.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          {styles.colorPalette.id === palette.id && (
                            <Check className="h-4 w-4 text-blue-500" />
                          )}
                          <span className="text-sm font-medium">{palette.name}</span>
                        </div>
                        <div className="flex gap-1">
                          {[palette.primary, palette.secondary, palette.accent, palette.background, palette.text].map((color, i) => (
                            <div
                              key={i}
                              className="w-6 h-6 rounded border border-gray-200"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-4">Current Palette Colors</h3>
                  <div className="grid grid-cols-4 gap-4">
                    {Object.entries(styles.colorPalette)
                      .filter(([key]) => !['id', 'name', 'chartColors'].includes(key))
                      .map(([key, value]) => (
                        <div key={key}>
                          <Label className="text-xs text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</Label>
                          <div className="flex gap-2 items-center">
                            <input
                              type="color"
                              value={value as string}
                              onChange={(e) => {
                                onStylesChange({
                                  ...styles,
                                  colorPalette: {
                                    ...styles.colorPalette,
                                    [key]: e.target.value,
                                  },
                                });
                              }}
                              className="w-10 h-9 rounded border cursor-pointer"
                            />
                            <Input
                              value={value as string}
                              onChange={(e) => {
                                onStylesChange({
                                  ...styles,
                                  colorPalette: {
                                    ...styles.colorPalette,
                                    [key]: e.target.value,
                                  },
                                });
                              }}
                              className="h-9 font-mono text-xs"
                            />
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-sm font-medium mb-4">Chart Colors</h3>
                  <div className="flex flex-wrap gap-2">
                    {styles.colorPalette.chartColors.map((color, index) => (
                      <div key={index} className="flex items-center gap-1">
                        <input
                          type="color"
                          value={color}
                          onChange={(e) => {
                            const newColors = [...styles.colorPalette.chartColors];
                            newColors[index] = e.target.value;
                            onStylesChange({
                              ...styles,
                              colorPalette: {
                                ...styles.colorPalette,
                                chartColors: newColors,
                              },
                            });
                          }}
                          className="w-8 h-8 rounded border cursor-pointer"
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => {
                            const newColors = styles.colorPalette.chartColors.filter((_, i) => i !== index);
                            onStylesChange({
                              ...styles,
                              colorPalette: {
                                ...styles.colorPalette,
                                chartColors: newColors,
                              },
                            });
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8"
                      onClick={() => {
                        onStylesChange({
                          ...styles,
                          colorPalette: {
                            ...styles.colorPalette,
                            chartColors: [...styles.colorPalette.chartColors, '#888888'],
                          },
                        });
                      }}
                    >
                      <Plus className="h-3 w-3 mr-1" /> Add Color
                    </Button>
                  </div>
                </div>
              </TabsContent>

              {/* Backgrounds Tab */}
              <TabsContent value="backgrounds" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-sm font-medium mb-4">Default Background</h3>
                  <div className="grid grid-cols-4 gap-3 mb-4">
                    {(['solid', 'gradient', 'image', 'pattern'] as const).map(type => (
                      <button
                        key={type}
                        onClick={() => updateBackground({ ...styles.defaultBackground, type })}
                        className={`p-3 rounded-lg border-2 transition-all capitalize ${
                          styles.defaultBackground.type === type
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>

                  {/* Solid Color */}
                  {styles.defaultBackground.type === 'solid' && (
                    <div className="space-y-4">
                      <div>
                        <Label className="text-xs text-gray-500">Background Color</Label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="color"
                            value={styles.defaultBackground.color || '#ffffff'}
                            onChange={(e) => updateBackground({ ...styles.defaultBackground, color: e.target.value })}
                            className="w-10 h-9 rounded border cursor-pointer"
                          />
                          <Input
                            value={styles.defaultBackground.color || '#ffffff'}
                            onChange={(e) => updateBackground({ ...styles.defaultBackground, color: e.target.value })}
                            className="h-9 font-mono text-xs w-32"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Gradient */}
                  {styles.defaultBackground.type === 'gradient' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-gray-500">Gradient Type</Label>
                          <Select
                            value={styles.defaultBackground.gradient?.type || 'linear'}
                            onValueChange={(value: 'linear' | 'radial') => {
                              updateBackground({
                                ...styles.defaultBackground,
                                gradient: {
                                  ...styles.defaultBackground.gradient,
                                  type: value,
                                  stops: styles.defaultBackground.gradient?.stops || [
                                    { color: '#ffffff', position: 0 },
                                    { color: '#e5e7eb', position: 100 },
                                  ],
                                },
                              });
                            }}
                          >
                            <SelectTrigger className="bg-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectItem value="linear">Linear</SelectItem>
                              <SelectItem value="radial">Radial</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        {styles.defaultBackground.gradient?.type === 'linear' && (
                          <div>
                            <Label className="text-xs text-gray-500">Angle (degrees)</Label>
                            <Input
                              type="number"
                              value={styles.defaultBackground.gradient?.angle || 180}
                              onChange={(e) => {
                                updateBackground({
                                  ...styles.defaultBackground,
                                  gradient: {
                                    ...styles.defaultBackground.gradient!,
                                    angle: parseInt(e.target.value) || 0,
                                  },
                                });
                              }}
                              className="h-9"
                              min={0}
                              max={360}
                            />
                          </div>
                        )}
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500 mb-2 block">Gradient Stops</Label>
                        <div className="space-y-2">
                          {(styles.defaultBackground.gradient?.stops || []).map((stop, index) => (
                            <div key={index} className="flex items-center gap-2">
                              <input
                                type="color"
                                value={stop.color}
                                onChange={(e) => {
                                  const newStops = [...(styles.defaultBackground.gradient?.stops || [])];
                                  newStops[index] = { ...stop, color: e.target.value };
                                  updateBackground({
                                    ...styles.defaultBackground,
                                    gradient: { ...styles.defaultBackground.gradient!, stops: newStops },
                                  });
                                }}
                                className="w-8 h-8 rounded border cursor-pointer"
                              />
                              <Input
                                type="number"
                                value={stop.position}
                                onChange={(e) => {
                                  const newStops = [...(styles.defaultBackground.gradient?.stops || [])];
                                  newStops[index] = { ...stop, position: parseInt(e.target.value) || 0 };
                                  updateBackground({
                                    ...styles.defaultBackground,
                                    gradient: { ...styles.defaultBackground.gradient!, stops: newStops },
                                  });
                                }}
                                className="h-8 w-20"
                                min={0}
                                max={100}
                              />
                              <span className="text-xs text-gray-500">%</span>
                              {(styles.defaultBackground.gradient?.stops?.length || 0) > 2 && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-6 w-6 p-0"
                                  onClick={() => {
                                    const newStops = (styles.defaultBackground.gradient?.stops || []).filter((_, i) => i !== index);
                                    updateBackground({
                                      ...styles.defaultBackground,
                                      gradient: { ...styles.defaultBackground.gradient!, stops: newStops },
                                    });
                                  }}
                                >
                                  <Trash2 className="h-3 w-3" />
                                </Button>
                              )}
                            </div>
                          ))}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              const newStops = [...(styles.defaultBackground.gradient?.stops || []), { color: '#888888', position: 50 }];
                              updateBackground({
                                ...styles.defaultBackground,
                                gradient: { ...styles.defaultBackground.gradient!, stops: newStops },
                              });
                            }}
                          >
                            <Plus className="h-3 w-3 mr-1" /> Add Stop
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Image */}
                  {styles.defaultBackground.type === 'image' && (
                    <div className="space-y-4">
                      <div>
                        <Label className="text-xs text-gray-500">Image URL</Label>
                        <div className="flex gap-2">
                          <Input
                            value={styles.defaultBackground.image?.url || ''}
                            onChange={(e) => {
                              updateBackground({
                                ...styles.defaultBackground,
                                image: {
                                  ...styles.defaultBackground.image,
                                  url: e.target.value,
                                  fit: styles.defaultBackground.image?.fit || 'cover',
                                  opacity: styles.defaultBackground.image?.opacity ?? 1,
                                  position: styles.defaultBackground.image?.position || 'center',
                                },
                              });
                            }}
                            placeholder="https://..."
                            className="h-9"
                          />
                          <Button variant="outline" size="sm" className="h-9">
                            <Upload className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <Label className="text-xs text-gray-500">Fit</Label>
                          <Select
                            value={styles.defaultBackground.image?.fit || 'cover'}
                            onValueChange={(value: 'cover' | 'contain' | 'fill' | 'tile') => {
                              updateBackground({
                                ...styles.defaultBackground,
                                image: { ...styles.defaultBackground.image!, fit: value },
                              });
                            }}
                          >
                            <SelectTrigger className="bg-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectItem value="cover">Cover</SelectItem>
                              <SelectItem value="contain">Contain</SelectItem>
                              <SelectItem value="fill">Fill</SelectItem>
                              <SelectItem value="tile">Tile</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Position</Label>
                          <Select
                            value={styles.defaultBackground.image?.position || 'center'}
                            onValueChange={(value: 'center' | 'top' | 'bottom' | 'left' | 'right') => {
                              updateBackground({
                                ...styles.defaultBackground,
                                image: { ...styles.defaultBackground.image!, position: value },
                              });
                            }}
                          >
                            <SelectTrigger className="bg-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectItem value="center">Center</SelectItem>
                              <SelectItem value="top">Top</SelectItem>
                              <SelectItem value="bottom">Bottom</SelectItem>
                              <SelectItem value="left">Left</SelectItem>
                              <SelectItem value="right">Right</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Opacity</Label>
                          <Input
                            type="number"
                            value={(styles.defaultBackground.image?.opacity ?? 1) * 100}
                            onChange={(e) => {
                              updateBackground({
                                ...styles.defaultBackground,
                                image: { ...styles.defaultBackground.image!, opacity: (parseInt(e.target.value) || 0) / 100 },
                              });
                            }}
                            className="h-9"
                            min={0}
                            max={100}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Pattern */}
                  {styles.defaultBackground.type === 'pattern' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-gray-500">Pattern Type</Label>
                          <Select
                            value={styles.defaultBackground.pattern?.type || 'dots'}
                            onValueChange={(value: 'dots' | 'lines' | 'grid' | 'diagonal') => {
                              updateBackground({
                                ...styles.defaultBackground,
                                pattern: {
                                  ...styles.defaultBackground.pattern,
                                  type: value,
                                  color: styles.defaultBackground.pattern?.color || '#e5e7eb',
                                  opacity: styles.defaultBackground.pattern?.opacity ?? 0.5,
                                  size: styles.defaultBackground.pattern?.size || 20,
                                },
                              });
                            }}
                          >
                            <SelectTrigger className="bg-white">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectItem value="dots">Dots</SelectItem>
                              <SelectItem value="lines">Lines</SelectItem>
                              <SelectItem value="grid">Grid</SelectItem>
                              <SelectItem value="diagonal">Diagonal</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Pattern Color</Label>
                          <div className="flex gap-2 items-center">
                            <input
                              type="color"
                              value={styles.defaultBackground.pattern?.color || '#e5e7eb'}
                              onChange={(e) => {
                                updateBackground({
                                  ...styles.defaultBackground,
                                  pattern: { ...styles.defaultBackground.pattern!, color: e.target.value },
                                });
                              }}
                              className="w-10 h-9 rounded border cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-gray-500">Size (px)</Label>
                          <Input
                            type="number"
                            value={styles.defaultBackground.pattern?.size || 20}
                            onChange={(e) => {
                              updateBackground({
                                ...styles.defaultBackground,
                                pattern: { ...styles.defaultBackground.pattern!, size: parseInt(e.target.value) || 20 },
                              });
                            }}
                            className="h-9"
                            min={5}
                            max={100}
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Opacity (%)</Label>
                          <Input
                            type="number"
                            value={(styles.defaultBackground.pattern?.opacity ?? 0.5) * 100}
                            onChange={(e) => {
                              updateBackground({
                                ...styles.defaultBackground,
                                pattern: { ...styles.defaultBackground.pattern!, opacity: (parseInt(e.target.value) || 0) / 100 },
                              });
                            }}
                            className="h-9"
                            min={0}
                            max={100}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Background Preview */}
                <div>
                  <h4 className="text-xs text-gray-500 mb-2">Preview</h4>
                  <div
                    className="w-full h-32 rounded-lg border"
                    style={getBackgroundStyle(styles.defaultBackground)}
                  />
                </div>

                {/* Logo Settings */}
                <div>
                  <h3 className="text-sm font-medium mb-4">Logo</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-gray-500">Logo URL</Label>
                      <Input
                        value={styles.logoUrl || ''}
                        onChange={(e) => onStylesChange({ ...styles, logoUrl: e.target.value })}
                        placeholder="https://..."
                        className="h-9"
                      />
                    </div>
                    <div>
                      <Label className="text-xs text-gray-500">Position</Label>
                      <Select
                        value={styles.logoPosition || 'bottom-right'}
                        onValueChange={(value: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right') => {
                          onStylesChange({ ...styles, logoPosition: value });
                        }}
                      >
                        <SelectTrigger className="bg-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="top-left">Top Left</SelectItem>
                          <SelectItem value="top-right">Top Right</SelectItem>
                          <SelectItem value="bottom-left">Bottom Left</SelectItem>
                          <SelectItem value="bottom-right">Bottom Right</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* Templates Tab */}
              <TabsContent value="templates" className="mt-0 space-y-6">
                <div>
                  <h3 className="text-sm font-medium mb-4">Slide Templates</h3>
                  <div className="grid grid-cols-3 gap-4">
                    {styles.templates.map(template => (
                      <div
                        key={template.id}
                        className={`relative p-3 rounded-lg border-2 transition-all cursor-pointer ${
                          styles.defaultTemplateId === template.id
                            ? 'border-blue-500 bg-blue-50'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => setDefaultTemplate(template.id)}
                      >
                        {styles.defaultTemplateId === template.id && (
                          <div className="absolute top-2 right-2">
                            <Check className="h-4 w-4 text-blue-500" />
                          </div>
                        )}
                        {/* Template Preview */}
                        <div className="aspect-video bg-white rounded border mb-2 relative overflow-hidden">
                          {template.placeholders.map(placeholder => (
                            <div
                              key={placeholder.id}
                              className="absolute bg-gray-100 border border-dashed border-gray-300 rounded text-[6px] text-gray-400 flex items-center justify-center"
                              style={{
                                left: `${placeholder.x}%`,
                                top: `${placeholder.y}%`,
                                width: `${placeholder.width}%`,
                                height: `${placeholder.height}%`,
                              }}
                            >
                              {placeholder.type}
                            </div>
                          ))}
                        </div>
                        <div className="text-sm font-medium">{template.name}</div>
                        <div className="text-xs text-gray-500">{template.description}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-center">
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" /> Create Custom Template
                  </Button>
                </div>
              </TabsContent>

              {/* Page Numbers Tab */}
              <TabsContent value="pagenumbers" className="mt-0 space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-medium">Page Numbers</h3>
                    <p className="text-xs text-gray-500">Show slide numbers on your presentation</p>
                  </div>
                  <Switch
                    checked={styles.pageNumbers.enabled}
                    onCheckedChange={(checked) => updatePageNumbers({ enabled: checked })}
                  />
                </div>

                {styles.pageNumbers.enabled && (
                  <>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-xs text-gray-500">Position</Label>
                        <Select
                          value={styles.pageNumbers.position}
                          onValueChange={(value: PageNumberConfig['position']) => {
                            updatePageNumbers({ position: value });
                          }}
                        >
                          <SelectTrigger className="bg-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-white">
                            <SelectItem value="bottom-left">Bottom Left</SelectItem>
                            <SelectItem value="bottom-center">Bottom Center</SelectItem>
                            <SelectItem value="bottom-right">Bottom Right</SelectItem>
                            <SelectItem value="top-left">Top Left</SelectItem>
                            <SelectItem value="top-center">Top Center</SelectItem>
                            <SelectItem value="top-right">Top Right</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Format</Label>
                        <Select
                          value={styles.pageNumbers.format}
                          onValueChange={(value: PageNumberConfig['format']) => {
                            updatePageNumbers({ format: value });
                          }}
                        >
                          <SelectTrigger className="bg-white">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-white">
                            <SelectItem value="number">1, 2, 3...</SelectItem>
                            <SelectItem value="number-total">1 / 10</SelectItem>
                            <SelectItem value="roman">I, II, III...</SelectItem>
                            <SelectItem value="custom">Custom</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {styles.pageNumbers.format === 'custom' && (
                      <div>
                        <Label className="text-xs text-gray-500">Custom Format</Label>
                        <Input
                          value={styles.pageNumbers.customFormat || ''}
                          onChange={(e) => updatePageNumbers({ customFormat: e.target.value })}
                          placeholder="Slide {n} of {total}"
                          className="h-9"
                        />
                        <p className="text-xs text-gray-400 mt-1">Use {'{n}'} for current and {'{total}'} for total</p>
                      </div>
                    )}

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label className="text-xs text-gray-500">Start From</Label>
                        <Input
                          type="number"
                          value={styles.pageNumbers.startFrom}
                          onChange={(e) => updatePageNumbers({ startFrom: parseInt(e.target.value) || 1 })}
                          className="h-9"
                          min={0}
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Font Size</Label>
                        <Input
                          type="number"
                          value={styles.pageNumbers.fontSize}
                          onChange={(e) => updatePageNumbers({ fontSize: parseInt(e.target.value) || 14 })}
                          className="h-9"
                          min={8}
                          max={48}
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Color</Label>
                        <div className="flex gap-2 items-center">
                          <input
                            type="color"
                            value={styles.pageNumbers.color}
                            onChange={(e) => updatePageNumbers({ color: e.target.value })}
                            className="w-10 h-9 rounded border cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Switch
                        checked={styles.pageNumbers.excludeFirst}
                        onCheckedChange={(checked) => updatePageNumbers({ excludeFirst: checked })}
                      />
                      <Label className="text-sm">Skip first slide (title slide)</Label>
                    </div>

                    {/* Preview */}
                    <div>
                      <h4 className="text-xs text-gray-500 mb-2">Preview</h4>
                      <div className="aspect-video bg-white rounded-lg border relative">
                        <div
                          className="absolute px-2 py-1"
                          style={{
                            fontSize: styles.pageNumbers.fontSize * 0.8,
                            color: styles.pageNumbers.color,
                            ...(styles.pageNumbers.position.includes('bottom') ? { bottom: 8 } : { top: 8 }),
                            ...(styles.pageNumbers.position.includes('left') ? { left: 12 } : {}),
                            ...(styles.pageNumbers.position.includes('right') ? { right: 12 } : {}),
                            ...(styles.pageNumbers.position.includes('center') ? { left: '50%', transform: 'translateX(-50%)' } : {}),
                          }}
                        >
                          {styles.pageNumbers.format === 'number' && '3'}
                          {styles.pageNumbers.format === 'number-total' && '3 / 10'}
                          {styles.pageNumbers.format === 'roman' && 'III'}
                          {styles.pageNumbers.format === 'custom' && (styles.pageNumbers.customFormat?.replace('{n}', '3').replace('{total}', '10') || '3')}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Header/Footer */}
                <div className="border-t pt-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-medium">Header</h3>
                      <p className="text-xs text-gray-500">Add text to the top of slides</p>
                    </div>
                    <Switch
                      checked={styles.headerFooter.header?.enabled || false}
                      onCheckedChange={(checked) => {
                        onStylesChange({
                          ...styles,
                          headerFooter: {
                            ...styles.headerFooter,
                            header: {
                              ...styles.headerFooter.header!,
                              enabled: checked,
                            },
                          },
                        });
                      }}
                    />
                  </div>

                  {styles.headerFooter.header?.enabled && (
                    <div className="grid grid-cols-3 gap-4 mb-6">
                      <div>
                        <Label className="text-xs text-gray-500">Left</Label>
                        <Input
                          value={styles.headerFooter.header?.left || ''}
                          onChange={(e) => {
                            onStylesChange({
                              ...styles,
                              headerFooter: {
                                ...styles.headerFooter,
                                header: { ...styles.headerFooter.header!, left: e.target.value },
                              },
                            });
                          }}
                          placeholder="Company Name"
                          className="h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Center</Label>
                        <Input
                          value={styles.headerFooter.header?.center || ''}
                          onChange={(e) => {
                            onStylesChange({
                              ...styles,
                              headerFooter: {
                                ...styles.headerFooter,
                                header: { ...styles.headerFooter.header!, center: e.target.value },
                              },
                            });
                          }}
                          placeholder="Presentation Title"
                          className="h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Right</Label>
                        <Input
                          value={styles.headerFooter.header?.right || ''}
                          onChange={(e) => {
                            onStylesChange({
                              ...styles,
                              headerFooter: {
                                ...styles.headerFooter,
                                header: { ...styles.headerFooter.header!, right: e.target.value },
                              },
                            });
                          }}
                          placeholder="Date"
                          className="h-9"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-sm font-medium">Footer</h3>
                      <p className="text-xs text-gray-500">Add text to the bottom of slides</p>
                    </div>
                    <Switch
                      checked={styles.headerFooter.footer?.enabled || false}
                      onCheckedChange={(checked) => {
                        onStylesChange({
                          ...styles,
                          headerFooter: {
                            ...styles.headerFooter,
                            footer: {
                              ...styles.headerFooter.footer!,
                              enabled: checked,
                            },
                          },
                        });
                      }}
                    />
                  </div>

                  {styles.headerFooter.footer?.enabled && (
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <Label className="text-xs text-gray-500">Left</Label>
                        <Input
                          value={styles.headerFooter.footer?.left || ''}
                          onChange={(e) => {
                            onStylesChange({
                              ...styles,
                              headerFooter: {
                                ...styles.headerFooter,
                                footer: { ...styles.headerFooter.footer!, left: e.target.value },
                              },
                            });
                          }}
                          placeholder="Confidential"
                          className="h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Center</Label>
                        <Input
                          value={styles.headerFooter.footer?.center || ''}
                          onChange={(e) => {
                            onStylesChange({
                              ...styles,
                              headerFooter: {
                                ...styles.headerFooter,
                                footer: { ...styles.headerFooter.footer!, center: e.target.value },
                              },
                            });
                          }}
                          className="h-9"
                        />
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Right</Label>
                        <Input
                          value={styles.headerFooter.footer?.right || ''}
                          onChange={(e) => {
                            onStylesChange({
                              ...styles,
                              headerFooter: {
                                ...styles.headerFooter,
                                footer: { ...styles.headerFooter.footer!, right: e.target.value },
                              },
                            });
                          }}
                          placeholder="© 2024"
                          className="h-9"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onStylesChange(createDefaultPresentationStyles())}
          >
            Reset to Defaults
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" onClick={onClose}>
              Apply Styles
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper function to generate CSS background style
function getBackgroundStyle(background: BackgroundConfig): React.CSSProperties {
  switch (background.type) {
    case 'solid':
      return { backgroundColor: background.color || '#ffffff' };
    case 'gradient':
      if (background.gradient) {
        const stops = background.gradient.stops
          .map(s => `${s.color} ${s.position}%`)
          .join(', ');
        if (background.gradient.type === 'linear') {
          return { background: `linear-gradient(${background.gradient.angle || 180}deg, ${stops})` };
        } else {
          return { background: `radial-gradient(circle, ${stops})` };
        }
      }
      return {};
    case 'image':
      if (background.image?.url) {
        return {
          backgroundImage: `url(${background.image.url})`,
          backgroundSize: background.image.fit === 'tile' ? 'auto' : background.image.fit,
          backgroundPosition: background.image.position,
          backgroundRepeat: background.image.fit === 'tile' ? 'repeat' : 'no-repeat',
          opacity: background.image.opacity,
        };
      }
      return {};
    case 'pattern':
      if (background.pattern) {
        const { type, color, size, opacity } = background.pattern;
        let patternSvg = '';
        switch (type) {
          case 'dots':
            patternSvg = `<circle cx="${size/2}" cy="${size/2}" r="2" fill="${color}" opacity="${opacity}"/>`;
            break;
          case 'lines':
            patternSvg = `<line x1="0" y1="${size}" x2="${size}" y2="${size}" stroke="${color}" stroke-opacity="${opacity}"/>`;
            break;
          case 'grid':
            patternSvg = `<line x1="${size}" y1="0" x2="${size}" y2="${size}" stroke="${color}" stroke-opacity="${opacity}"/><line x1="0" y1="${size}" x2="${size}" y2="${size}" stroke="${color}" stroke-opacity="${opacity}"/>`;
            break;
          case 'diagonal':
            patternSvg = `<line x1="0" y1="0" x2="${size}" y2="${size}" stroke="${color}" stroke-opacity="${opacity}"/>`;
            break;
        }
        const encodedSvg = encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">${patternSvg}</svg>`);
        return {
          backgroundColor: '#ffffff',
          backgroundImage: `url("data:image/svg+xml,${encodedSvg}")`,
        };
      }
      return {};
    default:
      return { backgroundColor: '#ffffff' };
  }
}
