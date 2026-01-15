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

  // Editor state
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(1);

  // Simple history for current slide (array-based, not per-slide map for simplicity)
  const [history, setHistory] = useState<Slide[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Get current active slide
  const activeSlide = slides[activeSlideIndex];

  // Notify parent of changes
  useEffect(() => {
    onSlidesChange?.(slides);
  }, [slides, onSlidesChange]);

  // Update a specific slide in the array
  const updateSlide = useCallback((index: number, updatedSlide: Slide) => {
    setSlides(prev => {
      const newSlides = [...prev];
      newSlides[index] = updatedSlide;
      return newSlides;
    });
  }, []);

  // Handle active slide change with history
  const handleSlideChange = useCallback((newSlide: Slide) => {
    updateSlide(activeSlideIndex, newSlide);
    
    // Add to history
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newSlide);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [activeSlideIndex, updateSlide, history, historyIndex]);

  // Reset history when switching slides
  const handleSlideSelect = useCallback((index: number) => {
    setActiveSlideIndex(index);
    setSelectedElementIds([]);
    setHistory([]);
    setHistoryIndex(-1);
  }, []);

  // Add a new slide
  const handleSlideAdd = useCallback((newSlide: Slide) => {
    setSlides(prev => [...prev, newSlide]);
    setActiveSlideIndex(slides.length); // Select the new slide
    setSelectedElementIds([]);
    setHistory([]);
    setHistoryIndex(-1);
  }, [slides.length]);

  // Delete a slide
  const handleSlideDelete = useCallback((index: number) => {
    if (slides.length <= 1) return;
    
    setSlides(prev => prev.filter((_, i) => i !== index));
    
    // Adjust active index if needed
    if (activeSlideIndex >= index && activeSlideIndex > 0) {
      setActiveSlideIndex(activeSlideIndex - 1);
    }
    setSelectedElementIds([]);
  }, [slides.length, activeSlideIndex]);

  // Duplicate a slide
  const handleSlideDuplicate = useCallback((index: number) => {
    const slideToDuplicate = slides[index];
    const duplicatedSlide: Slide = {
      ...slideToDuplicate,
      id: `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: `${slideToDuplicate.title} (Copy)`,
      position: slides.length,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      elements: slideToDuplicate.elements.map(el => ({
        ...el,
        id: `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      })),
    };
    
    setSlides(prev => {
      const newSlides = [...prev];
      newSlides.splice(index + 1, 0, duplicatedSlide);
      return newSlides;
    });
    setActiveSlideIndex(index + 1);
  }, [slides]);

  // Reorder slides
  const handleSlidesReorder = useCallback((fromIndex: number, toIndex: number) => {
    setSlides(prev => {
      const newSlides = [...prev];
      const [removed] = newSlides.splice(fromIndex, 1);
      newSlides.splice(toIndex, 0, removed);
      return newSlides;
    });
    
    // Update active index if it was affected
    if (activeSlideIndex === fromIndex) {
      setActiveSlideIndex(toIndex);
    } else if (fromIndex < activeSlideIndex && toIndex >= activeSlideIndex) {
      setActiveSlideIndex(activeSlideIndex - 1);
    } else if (fromIndex > activeSlideIndex && toIndex <= activeSlideIndex) {
      setActiveSlideIndex(activeSlideIndex + 1);
    }
  }, [activeSlideIndex]);

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prevSlide = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      updateSlide(activeSlideIndex, prevSlide);
    }
  }, [history, historyIndex, activeSlideIndex, updateSlide]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextSlide = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      updateSlide(activeSlideIndex, nextSlide);
    }
  }, [history, historyIndex, activeSlideIndex, updateSlide]);

  // Add element to active slide
  const handleAddElement = useCallback((type: ElementType, subtype?: string) => {
    if (!activeSlide) return;
    
    const now = new Date().toISOString();
    const elementId = `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const defaultPosition = {
      x: activeSlide.width / 4,
      y: activeSlide.height / 4,
      width: activeSlide.width / 2,
      height: activeSlide.height / 2,
      mode: 'grid' as const,
      grid: {
        column: 4,
        row: 3,
        columnSpan: 6,
        rowSpan: 4,
      },
    };

    const baseElement = createDefaultElement(type, defaultPosition);
    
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
      zIndex: activeSlide.elements.length + 1,
      locked: false,
      visible: true,
      createdAt: now,
      updatedAt: now,
    };

    const newSlide = {
      ...activeSlide,
      elements: [...activeSlide.elements, newElement],
      updatedAt: now,
    };

    handleSlideChange(newSlide);
    setSelectedElementIds([elementId]);
  }, [activeSlide, handleSlideChange]);

  // Toggle grid visibility
  const handleToggleGrid = useCallback(() => {
    setShowGrid(prev => !prev);
  }, []);

  // Change aspect ratio for active slide
  const handleAspectRatioChange = useCallback((ratio: AspectRatio) => {
    if (!activeSlide) return;
    
    const dimensions = getAspectRatioDimensions(ratio);
    const newSlide = {
      ...activeSlide,
      aspectRatio: ratio,
      width: dimensions.width,
      height: dimensions.height,
      updatedAt: new Date().toISOString(),
    };
    handleSlideChange(newSlide);
  }, [activeSlide, handleSlideChange]);

  // Change grid config for active slide
  const handleGridConfigChange = useCallback((config: GridConfig) => {
    if (!activeSlide) return;
    
    const newSlide = {
      ...activeSlide,
      grid: config,
      updatedAt: new Date().toISOString(),
    };
    handleSlideChange(newSlide);
  }, [activeSlide, handleSlideChange]);

  // Export
  const handleExport = useCallback(() => {
    console.log('Export slides:', slides);
    alert('Export functionality coming soon!');
  }, [slides]);

  // Keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (!activeSlide) return;

    // Delete selected elements
    if ((e.key === 'Delete' || e.key === 'Backspace') && selectedElementIds.length > 0) {
      e.preventDefault();
      const newElements = activeSlide.elements.filter(el => !selectedElementIds.includes(el.id));
      handleSlideChange({
        ...activeSlide,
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

    // Select all elements
    if ((e.metaKey || e.ctrlKey) && e.key === 'a') {
      e.preventDefault();
      setSelectedElementIds(activeSlide.elements.map(el => el.id));
    }

    // Escape to deselect
    if (e.key === 'Escape') {
      setSelectedElementIds([]);
    }

    // Arrow keys for slide navigation
    if (e.key === 'ArrowLeft' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (activeSlideIndex > 0) {
        handleSlideSelect(activeSlideIndex - 1);
      }
    }
    if (e.key === 'ArrowRight' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      if (activeSlideIndex < slides.length - 1) {
        handleSlideSelect(activeSlideIndex + 1);
      }
    }
  }, [activeSlide, activeSlideIndex, slides.length, selectedElementIds, handleSlideChange, handleUndo, handleRedo, handleSlideSelect]);

  if (!activeSlide) {
    return <div className="flex items-center justify-center h-full">No slides</div>;
  }

  return (
    <div 
      className="flex h-full bg-gray-50"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      {/* Slide list sidebar */}
      <SlideList
        slides={slides}
        activeSlideIndex={activeSlideIndex}
        threadId={threadId}
        onSlideSelect={handleSlideSelect}
        onSlideAdd={handleSlideAdd}
        onSlideDelete={handleSlideDelete}
        onSlideDuplicate={handleSlideDuplicate}
        onSlidesReorder={handleSlidesReorder}
        orientation="vertical"
      />

      {/* Main editor area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <ElementToolbar
          onAddElement={handleAddElement}
          showGrid={showGrid}
          onToggleGrid={handleToggleGrid}
          zoom={zoom}
          onZoomChange={setZoom}
          aspectRatio={activeSlide.aspectRatio}
          onAspectRatioChange={handleAspectRatioChange}
          gridConfig={activeSlide.grid}
          onGridConfigChange={handleGridConfigChange}
          onExport={handleExport}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
          onUndo={handleUndo}
          onRedo={handleRedo}
        />

        {/* Canvas */}
        <SlideCanvas
          slide={activeSlide}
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
            Slide {activeSlideIndex + 1} of {slides.length} • {activeSlide.elements.length} element{activeSlide.elements.length !== 1 ? 's' : ''}
            {selectedElementIds.length > 0 && ` • ${selectedElementIds.length} selected`}
          </div>
          <div>
            {activeSlide.width} × {activeSlide.height}px • {activeSlide.aspectRatio}
          </div>
        </div>
      </div>
    </div>
  );
}
