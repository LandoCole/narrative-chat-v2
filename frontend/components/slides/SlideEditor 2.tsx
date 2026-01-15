'use client';

import { useState, useCallback, useEffect } from 'react';
import { 
  Slide, 
  SlideElement, 
  ElementType,
  AspectRatio,
  GridConfig,
  createDefaultSlide,
  createDefaultElement,
  getAspectRatioDimensions
} from '@/lib/slideTypes';
import { SlideCanvas } from './SlideCanvas';
import { ElementToolbar } from './ElementToolbar';
import { SlideList } from './SlideList';

interface SlideEditorProps {
  initialSlides?: Slide[];
  threadId: string;
  onSlidesChange?: (slides: Slide[]) => void;
  onSave?: (slides: Slide[]) => void;
}

export function SlideEditor({
  initialSlides,
  threadId,
  onSlidesChange,
  onSave,
}: SlideEditorProps) {
  // Initialize slides array
  const [slides, setSlides] = useState<Slide[]>(() => {
    if (initialSlides && initialSlides.length > 0) {
      return initialSlides;
    }
    const defaultSlide = createDefaultSlide(threadId);
    defaultSlide.title = 'Slide 1';
    return [defaultSlide];
  });

  // Active slide index
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);

  // Get current active slide
  const activeSlide = slides[activeSlideIndex] || slides[0];

  // Editor state
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(1);

  // History for undo/redo (per slide)
  const [history, setHistory] = useState<Map<string, Slide[]>>(new Map());
  const [historyIndex, setHistoryIndex] = useState<Map<string, number>>(new Map());

  // Handle slide change with history
  const handleSlideChange = useCallback((newSlide: Slide) => {
    setSlide(newSlide);
    
    // Add to history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newSlide);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);

    onSlideChange?.(newSlide);
  }, [history, historyIndex, onSlideChange]);

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setSlide(history[historyIndex - 1]);
    }
  }, [history, historyIndex]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setSlide(history[historyIndex + 1]);
    }
  }, [history, historyIndex]);

  // Add element
  const handleAddElement = useCallback((type: ElementType, subtype?: string) => {
    const now = new Date().toISOString();
    const elementId = `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Calculate default position (center of slide, 1/4 size)
    const defaultPosition = {
      x: slide.width / 4,
      y: slide.height / 4,
      width: slide.width / 2,
      height: slide.height / 2,
      mode: 'grid' as const,
      grid: {
        column: 4,
        row: 3,
        columnSpan: 6,
        rowSpan: 4,
      },
    };

    // Create element with default content based on type
    const baseElement = createDefaultElement(type, defaultPosition);
    
    // Customize content based on subtype
    let content = baseElement.content;
    if (type === 'shape' && subtype) {
      content = {
        shape: subtype as 'rectangle' | 'circle' | 'line',
        fill: '#e5e7eb',
        stroke: '#9ca3af',
        strokeWidth: 1,
      };
    }

    const newElement: SlideElement = {
      id: elementId,
      type,
      content,
      position: defaultPosition,
      style: {},
      zIndex: slide.elements.length + 1,
      locked: false,
      visible: true,
      createdAt: now,
      updatedAt: now,
    };

    const newSlide = {
      ...slide,
      elements: [...slide.elements, newElement],
      updatedAt: now,
    };

    handleSlideChange(newSlide);
    setSelectedElementIds([elementId]);
  }, [slide, handleSlideChange]);

  // Toggle grid visibility
  const handleToggleGrid = useCallback(() => {
    setShowGrid(!showGrid);
  }, [showGrid]);

  // Change aspect ratio
  const handleAspectRatioChange = useCallback((ratio: AspectRatio) => {
    const dimensions = getAspectRatioDimensions(ratio);
    const newSlide = {
      ...slide,
      aspectRatio: ratio,
      width: dimensions.width,
      height: dimensions.height,
      updatedAt: new Date().toISOString(),
    };
    handleSlideChange(newSlide);
  }, [slide, handleSlideChange]);

  // Change grid config
  const handleGridConfigChange = useCallback((config: GridConfig) => {
    const newSlide = {
      ...slide,
      grid: config,
      updatedAt: new Date().toISOString(),
    };
    handleSlideChange(newSlide);
  }, [slide, handleSlideChange]);

  // Export (placeholder)
  const handleExport = useCallback(() => {
    console.log('Export slide:', slide);
    // TODO: Implement export functionality
    alert('Export functionality coming soon!');
  }, [slide]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    // Delete selected elements
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementIds.length > 0) {
      e.preventDefault();
      const newElements = slide.elements.filter(el => !selectedElementIds.includes(el.id));
      handleSlideChange({
        ...slide,
        elements: newElements,
        updatedAt: new Date().toISOString(),
      });
      setSelectedElementIds([]);
    }

    // Undo
    if ((e.metaKey || e.ctrlKey) && e.key === 'z' && !e.shiftKey) {
      e.preventDefault();
      handleUndo();
    }

    // Redo
    if ((e.metaKey || e.ctrlKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
      e.preventDefault();
      handleRedo();
    }

    // Select all
    if ((e.metaKey || e.ctrlKey) && e.key === 'a') {
      e.preventDefault();
      setSelectedElementIds(slide.elements.map(el => el.id));
    }

    // Escape to deselect
    if (e.key === 'Escape') {
      setSelectedElementIds([]);
    }
  }, [slide, selectedElementIds, handleSlideChange, handleUndo, handleRedo]);

  return (
    <div 
      className="flex flex-col h-full bg-gray-50"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Toolbar */}
      <ElementToolbar
        onAddElement={handleAddElement}
        showGrid={showGrid}
        onToggleGrid={handleToggleGrid}
        zoom={zoom}
        onZoomChange={setZoom}
        aspectRatio={slide.aspectRatio}
        onAspectRatioChange={handleAspectRatioChange}
        gridConfig={slide.grid}
        onGridConfigChange={handleGridConfigChange}
        onExport={handleExport}
        canUndo={historyIndex > 0}
        canRedo={historyIndex < history.length - 1}
        onUndo={handleUndo}
        onRedo={handleRedo}
      />

      {/* Canvas */}
      <SlideCanvas
        slide={slide}
        onSlideChange={handleSlideChange}
        selectedElementIds={selectedElementIds}
        onSelectionChange={setSelectedElementIds}
        showGrid={showGrid}
        zoom={zoom}
        editable={true}
      />

      {/* Status bar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-t text-xs text-gray-500">
        <div>
          {slide.elements.length} element{slide.elements.length !== 1 ? 's' : ''}
          {selectedElementIds.length > 0 && ` • ${selectedElementIds.length} selected`}
        </div>
        <div>
          {slide.width} × {slide.height}px • {slide.aspectRatio}
        </div>
      </div>
    </div>
  );
}
