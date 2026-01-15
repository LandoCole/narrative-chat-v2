'use client';

import { useState } from 'react';
import { X, Hash, Calendar, Building2, FileText, Settings } from 'lucide-react';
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
  PageNumberConfig,
  HeaderFooterConfig,
} from '@/lib/slideTypes';

interface PresentationSettingsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  styles: PresentationStyles;
  onStylesChange: (styles: PresentationStyles) => void;
}

export function PresentationSettingsDialog({
  isOpen,
  onClose,
  styles,
  onStylesChange,
}: PresentationSettingsDialogProps) {
  const [activeTab, setActiveTab] = useState<'pageNumbers' | 'headerFooter'>('pageNumbers');

  if (!isOpen) return null;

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

  const pageNumbers = styles.pageNumbers;
  const headerFooter = styles.headerFooter;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-xl shadow-2xl w-[900px] max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-white/10 rounded-lg">
              <Settings className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Presentation Settings</h2>
              <p className="text-xs text-gray-400">Page numbers, headers, footers & more</p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:bg-white/10">
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Tabs */}
        <div className="flex border-b bg-gray-50">
          <button
            onClick={() => setActiveTab('pageNumbers')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all ${
              activeTab === 'pageNumbers'
                ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Page Numbers
          </button>
          <button
            onClick={() => setActiveTab('headerFooter')}
            className={`flex-1 px-4 py-3 text-sm font-medium transition-all ${
              activeTab === 'headerFooter'
                ? 'text-gray-900 border-b-2 border-gray-900 bg-white'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            Header & Footer
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden flex">
          {/* Left: Controls */}
          <div className="w-[400px] border-r overflow-y-auto p-5 space-y-5">
            {activeTab === 'pageNumbers' ? (
              <div className="space-y-5">
                {/* Enable Page Numbers */}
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
                    {/* Position */}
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
                            className={`p-2 text-xs rounded-lg border-2 transition-all ${
                              pageNumbers.position === value
                                ? 'border-gray-900 bg-gray-50'
                                : 'border-gray-200 hover:border-gray-400'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Format */}
                    <div>
                      <Label className="text-sm font-medium">Format</Label>
                      <Select
                        value={pageNumbers.format}
                        onValueChange={(value) => updatePageNumbers({ format: value as PageNumberConfig['format'] })}
                      >
                        <SelectTrigger className="bg-white mt-2">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="number">1, 2, 3...</SelectItem>
                          <SelectItem value="number-total">1 / 10, 2 / 10...</SelectItem>
                          <SelectItem value="roman">I, II, III...</SelectItem>
                          <SelectItem value="custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Start From */}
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

                    {/* Skip Options */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Skip title slides</Label>
                        <Switch
                          checked={pageNumbers.excludeFirst}
                          onCheckedChange={(checked) => updatePageNumbers({ excludeFirst: checked })}
                        />
                      </div>
                    </div>

                    {/* Color */}
                    <div>
                      <Label className="text-sm font-medium">Color</Label>
                      <div className="flex gap-2 mt-2">
                        <input
                          type="color"
                          value={pageNumbers.color}
                          onChange={(e) => updatePageNumbers({ color: e.target.value })}
                          className="w-10 h-10 rounded border cursor-pointer"
                        />
                        <Input
                          value={pageNumbers.color}
                          onChange={(e) => updatePageNumbers({ color: e.target.value })}
                          className="flex-1 font-mono text-sm"
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="space-y-5">
                {/* Footer Settings */}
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
                        <Label className="text-xs text-gray-500">Left Text (e.g., Company Name)</Label>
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
                        <Label className="text-xs text-gray-500">Right Text (e.g., Date)</Label>
                        <Input
                          value={headerFooter.footer?.right || ''}
                          onChange={(e) => updateHeaderFooter({
                            footer: { ...headerFooter.footer!, right: e.target.value }
                          })}
                          placeholder="January 2025"
                          className="mt-1"
                        />
                      </div>
                      <div className="flex gap-3">
                        <div className="flex-1">
                          <Label className="text-xs text-gray-500">Font Size</Label>
                          <Input
                            type="number"
                            value={headerFooter.footer?.fontSize || 12}
                            onChange={(e) => updateHeaderFooter({
                              footer: { ...headerFooter.footer!, fontSize: parseInt(e.target.value) || 12 }
                            })}
                            className="mt-1"
                            min={8}
                            max={18}
                          />
                        </div>
                        <div className="flex-1">
                          <Label className="text-xs text-gray-500">Color</Label>
                          <div className="flex gap-1 mt-1">
                            <input
                              type="color"
                              value={headerFooter.footer?.color || '#64748b'}
                              onChange={(e) => updateHeaderFooter({
                                footer: { ...headerFooter.footer!, color: e.target.value }
                              })}
                              className="w-10 h-9 rounded border cursor-pointer"
                            />
                            <Input
                              value={headerFooter.footer?.color || '#64748b'}
                              onChange={(e) => updateHeaderFooter({
                                footer: { ...headerFooter.footer!, color: e.target.value }
                              })}
                              className="flex-1 font-mono text-xs"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Header Settings */}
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

          {/* Right: Slide Preview */}
          <div className="flex-1 bg-gray-100 p-6 flex items-center justify-center">
            <div className="w-full max-w-md">
              <div className="text-xs text-gray-500 mb-2 text-center">Live Preview</div>
              {/* Slide Preview */}
              <div className="aspect-video rounded-lg shadow-xl overflow-hidden bg-white relative">
                {/* Header */}
                {headerFooter.header?.enabled && (
                  <div 
                    className="absolute top-0 left-0 right-0 flex items-center justify-between px-4 py-2"
                    style={{ 
                      fontSize: (headerFooter.header.fontSize || 12) * 0.8,
                      color: headerFooter.header.color || '#64748b',
                    }}
                  >
                    <span>{headerFooter.header.left || ''}</span>
                    <span>{headerFooter.header.center || ''}</span>
                    <span>{headerFooter.header.right || ''}</span>
                  </div>
                )}

                {/* Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center p-8">
                  <h3 className="text-xl font-bold text-gray-800 mb-2">Slide Title</h3>
                  <p className="text-sm text-gray-500 text-center">
                    Your slide content appears here
                  </p>
                </div>

                {/* Footer */}
                {headerFooter.footer?.enabled && (
                  <div 
                    className="absolute bottom-0 left-0 right-0 flex items-center justify-between px-4 py-2"
                    style={{ 
                      fontSize: (headerFooter.footer.fontSize || 12) * 0.8,
                      color: headerFooter.footer.color || '#64748b',
                    }}
                  >
                    <span>{headerFooter.footer.left || ''}</span>
                    <span>{headerFooter.footer.center || ''}</span>
                    <span>{headerFooter.footer.right || ''}</span>
                  </div>
                )}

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
                      fontSize: pageNumbers.fontSize * 0.8,
                      color: pageNumbers.color,
                    }}
                  >
                    {pageNumbers.format === 'number' && pageNumbers.startFrom}
                    {pageNumbers.format === 'number-total' && `${pageNumbers.startFrom} / 10`}
                    {pageNumbers.format === 'roman' && 'I'}
                  </div>
                )}
              </div>

              {/* Legend */}
              <div className="flex justify-center gap-4 mt-4 text-xs text-gray-500">
                {pageNumbers.enabled && (
                  <span className="flex items-center gap-1">
                    <Hash className="h-3 w-3" /> Page numbers
                  </span>
                )}
                {headerFooter.footer?.enabled && (
                  <span className="flex items-center gap-1">
                    <FileText className="h-3 w-3" /> Footer
                  </span>
                )}
                {headerFooter.header?.enabled && (
                  <span className="flex items-center gap-1">
                    <FileText className="h-3 w-3" /> Header
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
          <div className="text-xs text-gray-500">
            These settings apply to all slides in your presentation
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button size="sm" onClick={onClose} className="bg-gray-900 hover:bg-gray-800 text-white">
              Apply Settings
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
