'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { 
  Slide, 
  SlideElement, 
  ElementType,
  AspectRatio,
  GridConfig,
  PresentationStyles,
  createDefaultElement,
  getAspectRatioDimensions,
  createDefaultPresentationStyles
} from '@/lib/slideTypes';
import { useSlides } from '@/lib/useSlides';
import { SlideCanvas } from './SlideCanvas';
import { ElementToolbar } from './ElementToolbar';
import { SlideList } from './SlideList';
import { SlideStyleSettings } from './SlideStyleSettings';
import { Loader2 } from 'lucide-react';
import { exportToPDF, exportToPowerPoint, exportToHTML, exportSlideAsImage } from '@/lib/exportSlides';

interface Artifact {
  id: string;
  thread_id: string;
  type: 'chart' | 'table' | 'insight' | 'code';
  title: string;
  content: any;
  position: number;
  created_at: string;
}

interface SlideEditorWithAPIProps {
  threadId: string;
  onSlidesChange?: (slides: Slide[]) => void;
  artifacts?: Artifact[];
}

export function SlideEditorWithAPI({
  threadId,
  onSlidesChange,
  artifacts = [],
}: SlideEditorWithAPIProps) {
  // Use the slides hook for API integration
  const {
    slides,
    loading,
    error,
    activeSlideIndex,
    setActiveSlideIndex,
    addSlide,
    updateSlide,
    deleteSlide,
    duplicateSlide,
    reorderSlides,
  } = useSlides({ threadId, autoSave: true, autoSaveDelay: 1000 });

  // Editor state
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [slideListCollapsed, setSlideListCollapsed] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [showStyleSettings, setShowStyleSettings] = useState(false);
  const [presentationStyles, setPresentationStyles] = useState<PresentationStyles>(createDefaultPresentationStyles);
  
  // Refs for export
  const slideCanvasRefs = useRef<Map<number, HTMLElement>>(new Map());

  // Simple history for undo/redo (local only, not persisted)
  const [history, setHistory] = useState<Slide[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Get current active slide
  const activeSlide = slides[activeSlideIndex];

  // Notify parent of changes
  useEffect(() => {
    onSlidesChange?.(slides);
  }, [slides, onSlidesChange]);


  // Handle slide change with history and API update
  const handleSlideChange = useCallback((newSlide: Slide) => {
    // Update via hook (handles API persistence)
    updateSlide(newSlide.id, newSlide);
    
    // Add to local history for undo/redo
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(newSlide);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [updateSlide, history, historyIndex]);

  // Add artifact element to slide
  const handleAddArtifact = useCallback((artifact: Artifact) => {
    if (!activeSlide) return;
    
    const now = new Date().toISOString();
    const elementId = `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const newElement: SlideElement = {
      id: elementId,
      type: 'chart',
      content: {
        artifactId: artifact.id,
        chartSpec: artifact.content,
      },
      position: {
        x: activeSlide.width / 8,
        y: activeSlide.height / 8,
        width: activeSlide.width * 0.75,
        height: activeSlide.height * 0.75,
        mode: 'grid' as const,
        grid: {
          column: 2,
          row: 2,
          columnSpan: 8,
          rowSpan: 6,
        },
      },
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

  // Handle slide select
  const handleSlideSelect = useCallback((index: number) => {
    setActiveSlideIndex(index);
    setSelectedElementIds([]);
    // Reset history when switching slides
    setHistory([]);
    setHistoryIndex(-1);
  }, [setActiveSlideIndex]);

  // Handle slide add
  const handleSlideAdd = useCallback(async (slide: Slide) => {
    await addSlide(slide);
  }, [addSlide]);

  // Handle slide delete
  const handleSlideDelete = useCallback(async (index: number) => {
    const slideToDelete = slides[index];
    if (slideToDelete) {
      await deleteSlide(slideToDelete.id);
    }
  }, [slides, deleteSlide]);

  // Handle slide duplicate
  const handleSlideDuplicate = useCallback(async (index: number) => {
    const slideToDuplicate = slides[index];
    if (slideToDuplicate) {
      await duplicateSlide(slideToDuplicate.id);
    }
  }, [slides, duplicateSlide]);

  // Undo
  const handleUndo = useCallback(() => {
    if (historyIndex > 0) {
      const prevSlide = history[historyIndex - 1];
      setHistoryIndex(historyIndex - 1);
      updateSlide(prevSlide.id, prevSlide);
    }
  }, [history, historyIndex, updateSlide]);

  // Redo
  const handleRedo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const nextSlide = history[historyIndex + 1];
      setHistoryIndex(historyIndex + 1);
      updateSlide(nextSlide.id, nextSlide);
    }
  }, [history, historyIndex, updateSlide]);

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

  // Export handlers
  const getSlideElements = useCallback((): HTMLElement[] => {
    // Get all slide canvas elements for export
    const elements: HTMLElement[] = [];
    const canvasContainer = document.querySelector('[data-slide-canvas]');
    if (canvasContainer) {
      elements.push(canvasContainer as HTMLElement);
    }
    return elements;
  }, []);

  const handleExportPDF = useCallback(async () => {
    if (slides.length === 0) return;
    setIsExporting(true);
    try {
      const slideElements = getSlideElements();
      if (slideElements.length > 0) {
        await exportToPDF(slides, slideElements, 'presentation');
      }
    } catch (error) {
      console.error('PDF export failed:', error);
      alert('Failed to export PDF. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [slides, getSlideElements]);

  const handleExportPowerPoint = useCallback(async () => {
    if (slides.length === 0) return;
    setIsExporting(true);
    try {
      const slideElements = getSlideElements();
      if (slideElements.length > 0) {
        await exportToPowerPoint(slides, slideElements, 'presentation');
      }
    } catch (error) {
      console.error('PowerPoint export failed:', error);
      alert('Failed to export PowerPoint. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [slides, getSlideElements]);

  const handleExportHTML = useCallback(async () => {
    if (slides.length === 0) return;
    setIsExporting(true);
    try {
      const slideElements = getSlideElements();
      if (slideElements.length > 0) {
        await exportToHTML(slides, slideElements, 'presentation');
      }
    } catch (error) {
      console.error('HTML export failed:', error);
      alert('Failed to export HTML. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [slides, getSlideElements]);

  const handleExportImage = useCallback(async () => {
    if (!activeSlide) return;
    setIsExporting(true);
    try {
      const slideElements = getSlideElements();
      if (slideElements.length > 0) {
        await exportSlideAsImage(slideElements[0], `slide-${activeSlideIndex + 1}`);
      }
    } catch (error) {
      console.error('Image export failed:', error);
      alert('Failed to export image. Please try again.');
    } finally {
      setIsExporting(false);
    }
  }, [activeSlide, activeSlideIndex, getSlideElements]);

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

  // Loading state
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          <span className="text-sm text-gray-500">Loading slides...</span>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="text-center">
          <p className="text-red-500 mb-2">Error loading slides</p>
          <p className="text-sm text-gray-500">{error}</p>
        </div>
      </div>
    );
  }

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
        onSlidesReorder={reorderSlides}
        orientation="vertical"
        collapsed={slideListCollapsed}
        onToggleCollapse={() => setSlideListCollapsed(!slideListCollapsed)}
      />

      {/* Main editor area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Toolbar */}
        <ElementToolbar
          onAddElement={handleAddElement}
          onAddArtifact={handleAddArtifact}
          artifacts={artifacts}
          showGrid={showGrid}
          onToggleGrid={handleToggleGrid}
          zoom={zoom}
          onZoomChange={setZoom}
          aspectRatio={activeSlide.aspectRatio}
          onAspectRatioChange={handleAspectRatioChange}
          gridConfig={activeSlide.grid}
          onGridConfigChange={handleGridConfigChange}
          onExportPDF={handleExportPDF}
          onExportPowerPoint={handleExportPowerPoint}
          onExportHTML={handleExportHTML}
          onExportImage={handleExportImage}
          canUndo={historyIndex > 0}
          canRedo={historyIndex < history.length - 1}
          onUndo={handleUndo}
          onRedo={handleRedo}
          onOpenStyleSettings={() => setShowStyleSettings(true)}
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
          <div className="flex items-center gap-3">
            <span className="text-green-600">● Auto-saving</span>
            <span>{activeSlide.width} × {activeSlide.height}px • {activeSlide.aspectRatio}</span>
          </div>
        </div>
      </div>

      {/* Style Settings Modal */}
      <SlideStyleSettings
        isOpen={showStyleSettings}
        onClose={() => setShowStyleSettings(false)}
        styles={presentationStyles}
        onStylesChange={setPresentationStyles}
      />
    </div>
  );
}
