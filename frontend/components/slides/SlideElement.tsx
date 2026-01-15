'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { 
  SlideElement, 
  TextContent, 
  ChartContent, 
  ImageContent, 
  ShapeContent,
  ResizeHandle 
} from '@/lib/slideTypes';
import * as Plot from '@observablehq/plot';
import { Trash2, Lock, Unlock, Move } from 'lucide-react';

// Chart renderer for slides - handles artifact spec format
function SlideChartRenderer({ spec, width, height }: { spec: any; width: number; height: number }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || !spec || !spec.data || spec.data.length === 0) return;

    try {
      containerRef.current.innerHTML = '';

      const { type, data, x, y, color } = spec;
      
      const baseOptions: any = {
        width: Math.max(200, width - 20),
        height: Math.max(150, height - 20),
        marginLeft: 50,
        marginBottom: 35,
        marginTop: 20,
        marginRight: 20,
        grid: true,
        style: { fontSize: '10px' },
      };

      let chart;
      switch (type) {
        case 'bar':
          chart = Plot.plot({
            ...baseOptions,
            marks: [
              Plot.barY(data, {
                x: x.column,
                y: y.column,
                fill: color?.column || '#3b82f6',
                tip: true,
              }),
              Plot.ruleY([0]),
            ],
            x: { label: x.label || x.column },
            y: { label: y.label || y.column },
            color: color ? { legend: true } : undefined,
          });
          break;
        case 'line':
          chart = Plot.plot({
            ...baseOptions,
            marks: [
              Plot.lineY(data, {
                x: x.column,
                y: y.column,
                stroke: color?.column || '#3b82f6',
                strokeWidth: 2,
                tip: true,
              }),
              Plot.dot(data, {
                x: x.column,
                y: y.column,
                fill: color?.column || '#3b82f6',
                r: 3,
              }),
            ],
            x: { label: x.label || x.column },
            y: { label: y.label || y.column },
            color: color ? { legend: true } : undefined,
          });
          break;
        case 'scatter':
          chart = Plot.plot({
            ...baseOptions,
            marks: [
              Plot.dot(data, {
                x: x.column,
                y: y.column,
                fill: color?.column || '#3b82f6',
                r: 4,
                tip: true,
              }),
            ],
            x: { label: x.label || x.column },
            y: { label: y.label || y.column },
            color: color ? { legend: true } : undefined,
          });
          break;
        case 'area':
          chart = Plot.plot({
            ...baseOptions,
            marks: [
              Plot.areaY(data, {
                x: x.column,
                y: y.column,
                fill: color?.column || '#3b82f6',
                fillOpacity: 0.3,
                tip: true,
              }),
              Plot.lineY(data, {
                x: x.column,
                y: y.column,
                stroke: color?.column || '#3b82f6',
                strokeWidth: 2,
              }),
            ],
            x: { label: x.label || x.column },
            y: { label: y.label || y.column },
            color: color ? { legend: true } : undefined,
          });
          break;
        default:
          chart = null;
      }

      if (chart) {
        containerRef.current.appendChild(chart);
      }
    } catch (error) {
      console.error('Error rendering slide chart:', error);
    }
  }, [spec, width, height]);

  return (
    <div 
      ref={containerRef} 
      className="w-full h-full flex items-center justify-center bg-white overflow-hidden"
    />
  );
}

interface SlideElementProps {
  element: SlideElement;
  scale: number;
  isSelected: boolean;
  onSelect: (e: React.MouseEvent) => void;
  onDragStart: (e: React.MouseEvent) => void;
  onResize: (width: number, height: number, x?: number, y?: number) => void;
  onDelete: () => void;
  onUpdate: (updates: Partial<SlideElement>) => void;
  editable?: boolean;
}

export function SlideElementComponent({
  element,
  scale,
  isSelected,
  onSelect,
  onDragStart,
  onResize,
  onDelete,
  onUpdate,
  editable = true,
}: SlideElementProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [resizeHandle, setResizeHandle] = useState<ResizeHandle | null>(null);
  const [resizeStart, setResizeStart] = useState<{ x: number; y: number; width: number; height: number; elemX: number; elemY: number } | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  // Handle resize start
  const handleResizeStart = useCallback((handle: ResizeHandle, e: React.MouseEvent) => {
    if (!editable || element.locked) return;
    
    e.preventDefault();
    e.stopPropagation();
    
    setIsResizing(true);
    setResizeHandle(handle);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: element.position.width,
      height: element.position.height,
      elemX: element.position.x,
      elemY: element.position.y,
    });
  }, [editable, element.locked, element.position]);

  // Handle resize move
  const handleResizeMove = useCallback((e: React.MouseEvent) => {
    if (!isResizing || !resizeStart || !resizeHandle) return;

    const deltaX = (e.clientX - resizeStart.x) / scale;
    const deltaY = (e.clientY - resizeStart.y) / scale;

    let newWidth = resizeStart.width;
    let newHeight = resizeStart.height;
    let newX = element.position.x;
    let newY = element.position.y;

    // Calculate new dimensions based on handle
    if (resizeHandle.includes('e')) {
      newWidth = resizeStart.width + deltaX;
    }
    if (resizeHandle.includes('w')) {
      newWidth = resizeStart.width - deltaX;
      newX = element.position.x + deltaX;
    }
    if (resizeHandle.includes('s')) {
      newHeight = resizeStart.height + deltaY;
    }
    if (resizeHandle.includes('n')) {
      newHeight = resizeStart.height - deltaY;
      newY = element.position.y + deltaY;
    }

    onResize(newWidth, newHeight, newX, newY);
  }, [isResizing, resizeStart, resizeHandle, scale, element.position, onResize]);

  // Handle resize end
  const handleResizeEnd = useCallback(() => {
    setIsResizing(false);
    setResizeHandle(null);
    setResizeStart(null);
  }, []);

  // Use global mouse events for resize to handle fast mouse movements
  useEffect(() => {
    if (!isResizing || !resizeStart || !resizeHandle) return;

    const handleGlobalMouseMove = (e: MouseEvent) => {
      const deltaX = (e.clientX - resizeStart.x) / scale;
      const deltaY = (e.clientY - resizeStart.y) / scale;

      let newWidth = resizeStart.width;
      let newHeight = resizeStart.height;
      let newX = resizeStart.elemX;
      let newY = resizeStart.elemY;

      // East edge: increase width
      if (resizeHandle.includes('e')) {
        newWidth = resizeStart.width + deltaX;
      }
      // West edge: decrease width, move x position
      if (resizeHandle.includes('w')) {
        newWidth = resizeStart.width - deltaX;
        newX = resizeStart.elemX + deltaX;
      }
      // South edge: increase height
      if (resizeHandle.includes('s')) {
        newHeight = resizeStart.height + deltaY;
      }
      // North edge: decrease height, move y position
      if (resizeHandle.includes('n')) {
        newHeight = resizeStart.height - deltaY;
        newY = resizeStart.elemY + deltaY;
      }

      // Enforce minimum size and adjust position if needed
      const minSize = 50;
      if (newWidth < minSize) {
        if (resizeHandle.includes('w')) {
          newX = resizeStart.elemX + resizeStart.width - minSize;
        }
        newWidth = minSize;
      }
      if (newHeight < minSize) {
        if (resizeHandle.includes('n')) {
          newY = resizeStart.elemY + resizeStart.height - minSize;
        }
        newHeight = minSize;
      }

      onResize(newWidth, newHeight, newX, newY);
    };

    const handleGlobalMouseUp = () => {
      setIsResizing(false);
      setResizeHandle(null);
      setResizeStart(null);
    };

    document.addEventListener('mousemove', handleGlobalMouseMove);
    document.addEventListener('mouseup', handleGlobalMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isResizing, resizeStart, resizeHandle, scale, element.position, onResize]);

  // Handle double click for text editing
  const handleDoubleClick = useCallback((e: React.MouseEvent) => {
    if (element.type === 'text' && editable && !element.locked) {
      e.stopPropagation();
      setIsEditing(true);
    }
  }, [element.type, editable, element.locked]);

  // Handle text change
  const handleTextChange = useCallback((newText: string) => {
    if (element.type === 'text') {
      onUpdate({
        content: { ...(element.content as TextContent), text: newText }
      });
    }
  }, [element.type, element.content, onUpdate]);

  // Handle text blur
  const handleTextBlur = useCallback(() => {
    setIsEditing(false);
  }, []);

  // Toggle lock
  const handleToggleLock = useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    onUpdate({ locked: !element.locked });
  }, [element.locked, onUpdate]);

  // Render element content based on type
  const renderContent = () => {
    switch (element.type) {
      case 'text':
        const textContent = element.content as TextContent;
        const isPlaceholder = textContent.text === 'Click to edit text';
        if (isEditing) {
          return (
            <textarea
              className="w-full h-full resize-none border-none outline-none bg-transparent"
              style={{
                fontSize: (textContent.fontSize || 24) * scale,
                fontWeight: textContent.fontWeight || 'normal',
                fontStyle: textContent.fontStyle || 'normal',
                textAlign: textContent.textAlign || 'left',
                color: textContent.color || '#000000',
                padding: (textContent.padding || 8) * scale,
              }}
              placeholder="Enter text..."
              value={isPlaceholder ? '' : textContent.text}
              onChange={(e) => handleTextChange(e.target.value)}
              onBlur={handleTextBlur}
              autoFocus
            />
          );
        }
        return (
          <div
            className="w-full h-full overflow-hidden"
            style={{
              fontSize: (textContent.fontSize || 24) * scale,
              fontWeight: textContent.fontWeight || 'normal',
              fontStyle: textContent.fontStyle || 'normal',
              textAlign: textContent.textAlign || 'left',
              color: isPlaceholder ? '#9ca3af' : (textContent.color || '#000000'),
              backgroundColor: textContent.backgroundColor,
              padding: (textContent.padding || 8) * scale,
            }}
          >
            {textContent.text}
          </div>
        );

      case 'chart':
        const chartContent = element.content as ChartContent;
        // Handle chart spec from artifact
        if (chartContent.chartSpec) {
          return (
            <SlideChartRenderer 
              spec={chartContent.chartSpec} 
              width={element.position.width * scale}
              height={element.position.height * scale}
            />
          );
        }
        return (
          <div className="w-full h-full flex items-center justify-center bg-gray-50 text-gray-400 text-sm">
            Chart placeholder
          </div>
        );

      case 'image':
        const imageContent = element.content as ImageContent;
        if (imageContent.src) {
          return (
            <img
              src={imageContent.src}
              alt={imageContent.alt || ''}
              className="w-full h-full"
              style={{ objectFit: imageContent.objectFit || 'contain' }}
            />
          );
        }
        return (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-sm border-2 border-dashed border-gray-300">
            Drop image here
          </div>
        );

      case 'shape':
        const shapeContent = element.content as ShapeContent;
        return (
          <div
            className="w-full h-full"
            style={{
              backgroundColor: shapeContent.fill || '#e5e7eb',
              border: shapeContent.stroke ? `${shapeContent.strokeWidth || 1}px solid ${shapeContent.stroke}` : 'none',
              borderRadius: shapeContent.shape === 'circle' ? '50%' : (shapeContent.borderRadius || 0),
            }}
          />
        );

      default:
        return (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-sm">
            {element.type}
          </div>
        );
    }
  };

  // Resize handles
  const resizeHandles: ResizeHandle[] = ['n', 's', 'e', 'w', 'ne', 'nw', 'se', 'sw'];

  const getHandleStyle = (handle: ResizeHandle): React.CSSProperties => {
    const size = 8;
    const offset = -size / 2;
    
    const base: React.CSSProperties = {
      position: 'absolute',
      width: size,
      height: size,
      backgroundColor: '#3b82f6',
      border: '1px solid white',
      borderRadius: 2,
      zIndex: 10,
    };

    switch (handle) {
      case 'n':
        return { ...base, top: offset, left: '50%', transform: 'translateX(-50%)', cursor: 'ns-resize' };
      case 's':
        return { ...base, bottom: offset, left: '50%', transform: 'translateX(-50%)', cursor: 'ns-resize' };
      case 'e':
        return { ...base, right: offset, top: '50%', transform: 'translateY(-50%)', cursor: 'ew-resize' };
      case 'w':
        return { ...base, left: offset, top: '50%', transform: 'translateY(-50%)', cursor: 'ew-resize' };
      case 'ne':
        return { ...base, top: offset, right: offset, cursor: 'nesw-resize' };
      case 'nw':
        return { ...base, top: offset, left: offset, cursor: 'nwse-resize' };
      case 'se':
        return { ...base, bottom: offset, right: offset, cursor: 'nwse-resize' };
      case 'sw':
        return { ...base, bottom: offset, left: offset, cursor: 'nesw-resize' };
      default:
        return base;
    }
  };

  if (!element.visible) return null;

  return (
    <div
      ref={elementRef}
      className={`absolute ${isSelected ? 'ring-2 ring-blue-500' : ''} ${element.locked ? 'opacity-75' : ''}`}
      style={{
        left: element.position.x * scale,
        top: element.position.y * scale,
        width: element.position.width * scale,
        height: element.position.height * scale,
        zIndex: element.zIndex,
        opacity: element.style.opacity,
        borderRadius: element.style.borderRadius,
        boxShadow: element.style.boxShadow,
        cursor: element.locked ? 'not-allowed' : (isResizing ? 'grabbing' : 'grab'),
        ...element.style,
      }}
      onClick={onSelect}
      onMouseDown={onDragStart}
      onDoubleClick={handleDoubleClick}
    >
      {/* Element content */}
      <div className="w-full h-full overflow-hidden">
        {renderContent()}
      </div>

      {/* Selection UI */}
      {isSelected && editable && (
        <>
          {/* Resize handles */}
          {!element.locked && resizeHandles.map(handle => (
            <div
              key={handle}
              style={getHandleStyle(handle)}
              onMouseDown={(e) => handleResizeStart(handle, e)}
            />
          ))}

          {/* Toolbar */}
          <div 
            className="absolute -top-10 left-0 flex items-center gap-1 bg-white rounded shadow-md px-2 py-1"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="p-1 hover:bg-gray-100 rounded"
              onClick={handleToggleLock}
              title={element.locked ? 'Unlock' : 'Lock'}
            >
              {element.locked ? (
                <Lock className="w-4 h-4 text-gray-600" />
              ) : (
                <Unlock className="w-4 h-4 text-gray-600" />
              )}
            </button>
            <button
              className="p-1 hover:bg-red-50 rounded"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              title="Delete"
            >
              <Trash2 className="w-4 h-4 text-red-600" />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
