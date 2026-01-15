'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Type, 
  Image, 
  BarChart3, 
  Square, 
  Circle,
  Minus,
  Grid3X3,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  Undo,
  Redo,
  Download,
  Settings,
  Layers,
  Table2,
  Lightbulb,
  FileText,
  FileImage,
  Presentation,
  Globe,
  Paintbrush
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { ElementType, AspectRatio, GridConfig } from '@/lib/slideTypes';

interface Artifact {
  id: string;
  thread_id: string;
  type: 'chart' | 'table' | 'insight' | 'code';
  title: string;
  content: any;
  position: number;
  created_at: string;
}

interface ElementToolbarProps {
  onAddElement: (type: ElementType, subtype?: string) => void;
  onAddArtifact?: (artifact: Artifact) => void;
  artifacts?: Artifact[];
  showGrid: boolean;
  onToggleGrid: () => void;
  zoom: number;
  onZoomChange: (zoom: number) => void;
  aspectRatio: AspectRatio;
  onAspectRatioChange: (ratio: AspectRatio) => void;
  gridConfig: GridConfig;
  onGridConfigChange: (config: GridConfig) => void;
  onExportPDF?: () => void;
  onExportPowerPoint?: () => void;
  onExportHTML?: () => void;
  onExportImage?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
  onOpenStyleSettings?: () => void;
}

export function ElementToolbar({
  onAddElement,
  onAddArtifact,
  artifacts = [],
  showGrid,
  onToggleGrid,
  zoom,
  onZoomChange,
  aspectRatio,
  onAspectRatioChange,
  gridConfig,
  onGridConfigChange,
  onExportPDF,
  onExportPowerPoint,
  onExportHTML,
  onExportImage,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
  onOpenStyleSettings,
}: ElementToolbarProps) {
  const [isGridMenuOpen, setIsGridMenuOpen] = useState(false);

  const aspectRatios: { value: AspectRatio; label: string }[] = [
    { value: '16:9', label: '16:9 (Widescreen)' },
    { value: '4:3', label: '4:3 (Standard)' },
    { value: '3:4', label: '3:4 (Portrait)' },
    { value: '1:1', label: '1:1 (Square)' },
  ];

  const gridPresets = [
    { columns: 12, rows: 9, label: '12×9 (Default)' },
    { columns: 6, rows: 4, label: '6×4 (Large)' },
    { columns: 3, rows: 3, label: '3×3 (Simple)' },
    { columns: 4, rows: 3, label: '4×3 (Quarters)' },
    { columns: 2, rows: 2, label: '2×2 (Minimal)' },
  ];

  const zoomLevels = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div className="flex items-center justify-between px-4 py-2 bg-white border-b">
      {/* Left: Element tools */}
      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 mr-2">Add:</span>
        
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 hover:bg-black/5"
          onClick={() => onAddElement('text')}
          title="Add Text"
        >
          <Type className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 hover:bg-black/5"
              title="Add Artifact"
            >
              <Layers className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="max-h-[300px] overflow-y-auto">
            <DropdownMenuLabel>Add Artifact</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {artifacts.length === 0 ? (
              <DropdownMenuItem disabled>
                <span className="text-gray-400 text-sm">No artifacts available</span>
              </DropdownMenuItem>
            ) : (
              artifacts.map(artifact => (
                <DropdownMenuItem 
                  key={artifact.id}
                  onClick={() => onAddArtifact?.(artifact)}
                  className="flex items-center gap-2"
                >
                  {artifact.type === 'chart' && <BarChart3 className="h-4 w-4 text-blue-600" />}
                  {artifact.type === 'table' && <Table2 className="h-4 w-4 text-green-600" />}
                  {artifact.type === 'insight' && <Lightbulb className="h-4 w-4 text-yellow-600" />}
                  {artifact.type === 'code' && <FileText className="h-4 w-4 text-purple-600" />}
                  <span className="truncate max-w-[200px]">{artifact.title}</span>
                </DropdownMenuItem>
              ))
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 hover:bg-black/5"
          onClick={() => onAddElement('image')}
          title="Add Image"
        >
          <Image className="h-4 w-4" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 hover:bg-black/5"
              title="Add Shape"
            >
              <Square className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Shape</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onAddElement('shape', 'rectangle')}>
              <Square className="h-4 w-4 mr-2" /> Rectangle
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddElement('shape', 'circle')}>
              <Circle className="h-4 w-4 mr-2" /> Circle
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onAddElement('shape', 'line')}>
              <Minus className="h-4 w-4 mr-2" /> Line
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="w-px h-6 bg-gray-200 mx-2" />

        {/* Undo/Redo */}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 hover:bg-black/5"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo"
        >
          <Undo className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 hover:bg-black/5"
          onClick={onRedo}
          disabled={!canRedo}
          title="Redo"
        >
          <Redo className="h-4 w-4" />
        </Button>
      </div>

      {/* Center: View controls */}
      <div className="flex items-center gap-2">
        {/* Grid toggle */}
        <Button
          variant="ghost"
          size="sm"
          className={`h-8 px-2 ${showGrid ? 'bg-black/5' : ''}`}
          onClick={onToggleGrid}
          title={showGrid ? 'Hide Grid' : 'Show Grid'}
        >
          {showGrid ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
          <span className="ml-1 text-xs">Grid</span>
        </Button>

        {/* Grid settings */}
        <DropdownMenu open={isGridMenuOpen} onOpenChange={setIsGridMenuOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 hover:bg-black/5"
              title="Grid Settings"
            >
              <Grid3X3 className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Grid Size</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {gridPresets.map(preset => (
              <DropdownMenuItem
                key={preset.label}
                onClick={() => {
                  onGridConfigChange({
                    ...gridConfig,
                    columns: preset.columns,
                    rows: preset.rows,
                  });
                  setIsGridMenuOpen(false);
                }}
              >
                <span className={
                  gridConfig.columns === preset.columns && gridConfig.rows === preset.rows
                    ? 'font-medium'
                    : ''
                }>
                  {preset.label}
                </span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => {
                onGridConfigChange({ ...gridConfig, snap: !gridConfig.snap });
              }}
            >
              {gridConfig.snap ? '✓ ' : '  '}Snap to Grid
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="w-px h-6 bg-gray-200 mx-1" />

        {/* Zoom controls */}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 hover:bg-black/5"
          onClick={() => onZoomChange(Math.max(0.25, zoom - 0.25))}
          disabled={zoom <= 0.25}
          title="Zoom Out"
        >
          <ZoomOut className="h-4 w-4" />
        </Button>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-3 hover:bg-black/5 min-w-[60px]"
            >
              {Math.round(zoom * 100)}%
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {zoomLevels.map(level => (
              <DropdownMenuItem
                key={level}
                onClick={() => onZoomChange(level)}
              >
                <span className={zoom === level ? 'font-medium' : ''}>
                  {Math.round(level * 100)}%
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 hover:bg-black/5"
          onClick={() => onZoomChange(Math.min(3, zoom + 0.25))}
          disabled={zoom >= 3}
          title="Zoom In"
        >
          <ZoomIn className="h-4 w-4" />
        </Button>
      </div>

      {/* Right: Slide settings & export */}
      <div className="flex items-center gap-1">
        {/* Style Settings */}
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 hover:bg-black/5"
          onClick={onOpenStyleSettings}
          title="Presentation Styles"
        >
          <Paintbrush className="h-4 w-4 mr-1" />
          <span className="text-xs">Styles</span>
        </Button>

        <div className="w-px h-6 bg-gray-200 mx-1" />

        {/* Aspect ratio */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 px-2 hover:bg-black/5"
              title="Aspect Ratio"
            >
              <Settings className="h-4 w-4 mr-1" />
              <span className="text-xs">{aspectRatio}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuLabel>Aspect Ratio</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {aspectRatios.map(ratio => (
              <DropdownMenuItem
                key={ratio.value}
                onClick={() => onAspectRatioChange(ratio.value)}
              >
                <span className={aspectRatio === ratio.value ? 'font-medium' : ''}>
                  {ratio.label}
                </span>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="w-px h-6 bg-gray-200 mx-1" />

        {/* Export */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3 border-black text-black hover:bg-black/5"
            >
              <Download className="h-4 w-4 mr-1" />
              Export
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Export As</DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onExportPDF}>
              <FileText className="h-4 w-4 mr-2 text-red-600" />
              PDF Document
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportPowerPoint}>
              <Presentation className="h-4 w-4 mr-2 text-orange-600" />
              PowerPoint (.pptx)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onExportHTML}>
              <Globe className="h-4 w-4 mr-2 text-blue-600" />
              HTML (Web)
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onExportImage}>
              <FileImage className="h-4 w-4 mr-2 text-green-600" />
              Current Slide as PNG
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
