'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { 
  Slide, 
  SlideElement, 
  ElementPosition,
  GridConfig,
  gridToAbsolute,
  absoluteToGrid 
} from '@/lib/slideTypes';
import { SlideElementComponent } from './SlideElement';
import { GridOverlay } from './GridOverlay';

interface SlideCanvasProps {
  slide: Slide;
  onSlideChange: (slide: Slide) => void;
  selectedElementIds: string[];
  onSelectionChange: (ids: string[]) => void;
  showGrid?: boolean;
  zoom?: number;
  editable?: boolean;
}

export function SlideCanvas({
  slide,
  onSlideChange,
  selectedElementIds,
  onSelectionChange,
  showGrid = true,
  zoom = 1,
  editable = true,
}: SlideCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number } | null>(null);
  const [dragElementId, setDragElementId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Calculate scale to fit canvas in container
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const updateScale = () => {
      if (containerRef.current) {
        const containerWidth = containerRef.current.clientWidth - 48; // padding
        const containerHeight = containerRef.current.clientHeight - 48;
        const scaleX = containerWidth / slide.width;
        const scaleY = containerHeight / slide.height;
        setScale(Math.min(scaleX, scaleY, 1) * zoom);
      }
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [slide.width, slide.height, zoom]);

  // Handle canvas click (deselect)
  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === canvasRef.current) {
      onSelectionChange([]);
    }
  }, [onSelectionChange]);

  // Handle element selection
  const handleElementSelect = useCallback((elementId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    
    if (e.shiftKey) {
      // Multi-select
      if (selectedElementIds.includes(elementId)) {
        onSelectionChange(selectedElementIds.filter(id => id !== elementId));
      } else {
        onSelectionChange([...selectedElementIds, elementId]);
      }
    } else {
      // Single select
      onSelectionChange([elementId]);
    }
  }, [selectedElementIds, onSelectionChange]);

  // Handle element drag start
  const handleDragStart = useCallback((elementId: string, e: React.MouseEvent) => {
    if (!editable) return;
    
    e.preventDefault();
    e.stopPropagation();

    const element = slide.elements.find(el => el.id === elementId);
    if (!element || element.locked) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    setIsDragging(true);
    setDragElementId(elementId);
    setDragStart({
      x: (e.clientX - rect.left) / scale,
      y: (e.clientY - rect.top) / scale,
    });
    setDragOffset({
      x: (e.clientX - rect.left) / scale - element.position.x,
      y: (e.clientY - rect.top) / scale - element.position.y,
    });

    // Select if not already selected
    if (!selectedElementIds.includes(elementId)) {
      onSelectionChange([elementId]);
    }
  }, [slide.elements, scale, editable, selectedElementIds, onSelectionChange]);

  // Handle mouse move (dragging)
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging || !dragElementId || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    let newX = (e.clientX - rect.left) / scale - dragOffset.x;
    let newY = (e.clientY - rect.top) / scale - dragOffset.y;

    // Snap to grid if enabled
    if (slide.grid.enabled && slide.grid.snap) {
      const cellWidth = (slide.width - (slide.grid.columns + 1) * slide.grid.gap) / slide.grid.columns;
      const cellHeight = (slide.height - (slide.grid.rows + 1) * slide.grid.gap) / slide.grid.rows;
      
      newX = Math.round((newX - slide.grid.gap) / (cellWidth + slide.grid.gap)) * (cellWidth + slide.grid.gap) + slide.grid.gap;
      newY = Math.round((newY - slide.grid.gap) / (cellHeight + slide.grid.gap)) * (cellHeight + slide.grid.gap) + slide.grid.gap;
    }

    // Clamp to canvas bounds - allow up to 1 slide width/height off-slide
    const element = slide.elements.find(el => el.id === dragElementId);
    if (element) {
      const minX = -slide.width;
      const maxX = slide.width;
      const minY = -slide.height;
      const maxY = slide.height;
      newX = Math.max(minX, Math.min(newX, maxX));
      newY = Math.max(minY, Math.min(newY, maxY));
    }

    // Update element position
    const updatedElements = slide.elements.map(el => {
      if (el.id === dragElementId) {
        const newPosition: ElementPosition = {
          ...el.position,
          x: newX,
          y: newY,
        };

        // Update grid position if in grid mode
        if (el.position.mode === 'grid') {
          newPosition.grid = absoluteToGrid(
            { x: newX, y: newY, width: el.position.width, height: el.position.height },
            slide.grid,
            slide.width,
            slide.height
          );
        }

        return { ...el, position: newPosition, updatedAt: new Date().toISOString() };
      }
      return el;
    });

    onSlideChange({ ...slide, elements: updatedElements, updatedAt: new Date().toISOString() });
  }, [isDragging, dragElementId, dragOffset, scale, slide, onSlideChange]);

  // Handle mouse up (end drag)
  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragElementId(null);
    setDragStart(null);
  }, []);

  // Handle element resize
  const handleElementResize = useCallback((
    elementId: string,
    newWidth: number,
    newHeight: number,
    newX?: number,
    newY?: number
  ) => {
    const updatedElements = slide.elements.map(el => {
      if (el.id === elementId) {
        // Enforce minimum size
        const width = Math.max(50, newWidth);
        const height = Math.max(50, newHeight);
        
        // Calculate position with bounds constraints
        let x = newX !== undefined ? newX : el.position.x;
        let y = newY !== undefined ? newY : el.position.y;
        
        // Clamp position - allow up to 1 slide width/height off-slide
        const minX = -slide.width;
        const maxX = slide.width;
        const minY = -slide.height;
        const maxY = slide.height;
        x = Math.max(minX, Math.min(x, maxX));
        y = Math.max(minY, Math.min(y, maxY));

        const newPosition: ElementPosition = {
          ...el.position,
          width,
          height,
          x,
          y,
        };

        // Update grid position if in grid mode
        if (el.position.mode === 'grid') {
          newPosition.grid = absoluteToGrid(
            newPosition,
            slide.grid,
            slide.width,
            slide.height
          );
        }

        return { ...el, position: newPosition, updatedAt: new Date().toISOString() };
      }
      return el;
    });

    onSlideChange({ ...slide, elements: updatedElements, updatedAt: new Date().toISOString() });
  }, [slide, onSlideChange]);

  // Handle element delete
  const handleElementDelete = useCallback((elementId: string) => {
    const updatedElements = slide.elements.filter(el => el.id !== elementId);
    onSlideChange({ ...slide, elements: updatedElements, updatedAt: new Date().toISOString() });
    onSelectionChange(selectedElementIds.filter(id => id !== elementId));
  }, [slide, selectedElementIds, onSlideChange, onSelectionChange]);

  // Handle element update
  const handleElementUpdate = useCallback((elementId: string, updates: Partial<SlideElement>) => {
    const updatedElements = slide.elements.map(el => {
      if (el.id === elementId) {
        return { ...el, ...updates, updatedAt: new Date().toISOString() };
      }
      return el;
    });

    onSlideChange({ ...slide, elements: updatedElements, updatedAt: new Date().toISOString() });
  }, [slide, onSlideChange]);

  // Sort elements by z-index for rendering
  const sortedElements = [...slide.elements].sort((a, b) => a.zIndex - b.zIndex);

  return (
    <div 
      ref={containerRef}
      className="flex-1 flex items-center justify-center bg-gray-100 p-6 overflow-hidden min-h-0 min-w-0"
    >
      <div
        ref={canvasRef}
        data-slide-canvas
        className="relative bg-white shadow-xl rounded-sm"
        style={{
          width: slide.width * scale,
          height: slide.height * scale,
          backgroundColor: slide.theme.background,
          cursor: isDragging ? 'grabbing' : 'default',
        }}
        onClick={handleCanvasClick}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Grid overlay */}
        {showGrid && slide.grid.enabled && (
          <GridOverlay
            grid={slide.grid}
            width={slide.width}
            height={slide.height}
            scale={scale}
          />
        )}

        {/* Elements */}
        {sortedElements.map(element => (
          <SlideElementComponent
            key={element.id}
            element={element}
            scale={scale}
            isSelected={selectedElementIds.includes(element.id)}
            onSelect={(e: React.MouseEvent) => handleElementSelect(element.id, e)}
            onDragStart={(e: React.MouseEvent) => handleDragStart(element.id, e)}
            onResize={(w: number, h: number, x?: number, y?: number) => handleElementResize(element.id, w, h, x, y)}
            onDelete={() => handleElementDelete(element.id)}
            onUpdate={(updates: Partial<SlideElement>) => handleElementUpdate(element.id, updates)}
            editable={editable}
          />
        ))}
      </div>
    </div>
  );
}
