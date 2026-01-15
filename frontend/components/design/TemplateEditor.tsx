'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  Type, 
  Image, 
  Square, 
  Circle,
  Minus,
  Lock,
  Unlock,
  Trash2,
  Copy,
  Eye,
  EyeOff,
  ZoomIn,
  ZoomOut,
  Building2,
  MousePointer,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from '@/components/ui/dropdown-menu';
import { 
  SlideTemplate, 
  TemplateElement,
  PresentationStyles,
  TextContent,
  ElementType,
} from '@/lib/slideTypes';

interface TemplateEditorProps {
  template: SlideTemplate;
  styles: PresentationStyles;
  onTemplateChange: (template: SlideTemplate) => void;
}

export function TemplateEditor({
  template,
  styles,
  onTemplateChange,
}: TemplateEditorProps) {
  const [selectedElementIds, setSelectedElementIds] = useState<string[]>([]);
  const [editingElementId, setEditingElementId] = useState<string | null>(null);
  const [showGrid, setShowGrid] = useState(true);
  const [zoom, setZoom] = useState(0.5);
  const [editingName, setEditingName] = useState(false);
  const [tempName, setTempName] = useState(template.name);
  const canvasRef = useRef<HTMLDivElement>(null);
  const clickedOnElementRef = useRef(false);

  // Update temp name when template changes
  useEffect(() => {
    setTempName(template.name);
  }, [template.name]);

  // Clear selection when template changes
  useEffect(() => {
    setSelectedElementIds([]);
    setEditingElementId(null);
  }, [template.id]);

  const handleNameSave = () => {
    if (tempName.trim()) {
      onTemplateChange({
        ...template,
        name: tempName.trim(),
        updatedAt: new Date().toISOString(),
      });
    }
    setEditingName(false);
  };

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    // Only clear selection if we didn't click on an element
    if (!clickedOnElementRef.current) {
      setSelectedElementIds([]);
      setEditingElementId(null);
    }
    clickedOnElementRef.current = false;
  }, []);

  const handleElementSelect = useCallback((elementId: string) => {
    clickedOnElementRef.current = true;
    setSelectedElementIds([elementId]);
  }, []);

  const handleElementDoubleClick = useCallback((elementId: string) => {
    clickedOnElementRef.current = true;
    setEditingElementId(elementId);
  }, []);

  const handleAddElement = useCallback((
    type: ElementType, 
    placeholderType?: TemplateElement['placeholderType'],
    locked: boolean = false
  ) => {
    const now = new Date().toISOString();
    const elementId = `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    let content: TextContent = {
      text: placeholderType ? `Click to add ${placeholderType}` : 'Text',
      fontSize: 24,
      fontWeight: 'normal',
      textAlign: 'left',
      color: '#000000',
    };

    // Special content for specific placeholder types
    if (placeholderType === 'title') {
      content = { ...content, text: 'Click to add title', fontSize: 44, fontWeight: 'bold' };
    } else if (placeholderType === 'subtitle') {
      content = { ...content, text: 'Click to add subtitle', fontSize: 24 };
    } else if (placeholderType === 'footer') {
      content = { ...content, text: 'Footer text', fontSize: 12 };
    }

    const newElement: TemplateElement = {
      id: elementId,
      type,
      placeholderType,
      content,
      position: {
        x: template.width / 4,
        y: template.height / 4,
        width: template.width / 2,
        height: type === 'text' ? 100 : template.height / 4,
        mode: 'absolute',
      },
      style: {},
      zIndex: template.elements.length + 1,
      locked,
      visible: true,
      name: placeholderType || type,
      placeholderText: content.text,
    };

    onTemplateChange({
      ...template,
      elements: [...template.elements, newElement],
      updatedAt: new Date().toISOString(),
    });
    setSelectedElementIds([elementId]);
  }, [template, onTemplateChange]);

  const handleElementUpdate = useCallback((elementId: string, updates: Partial<TemplateElement>) => {
    onTemplateChange({
      ...template,
      elements: template.elements.map(el =>
        el.id === elementId ? { ...el, ...updates } : el
      ),
      updatedAt: new Date().toISOString(),
    });
  }, [template, onTemplateChange]);

  const handleDeleteSelected = useCallback(() => {
    if (selectedElementIds.length === 0) return;
    onTemplateChange({
      ...template,
      elements: template.elements.filter(el => !selectedElementIds.includes(el.id)),
      updatedAt: new Date().toISOString(),
    });
    setSelectedElementIds([]);
  }, [template, selectedElementIds, onTemplateChange]);

  const handleToggleLock = useCallback((elementId: string) => {
    const element = template.elements.find(el => el.id === elementId);
    if (element) {
      handleElementUpdate(elementId, { locked: !element.locked });
    }
  }, [template.elements, handleElementUpdate]);

  const handleDuplicateSelected = useCallback(() => {
    if (selectedElementIds.length === 0) return;
    const now = new Date().toISOString();
    const newElements = selectedElementIds.map(id => {
      const original = template.elements.find(el => el.id === id);
      if (!original) return null;
      return {
        ...original,
        id: `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        position: {
          ...original.position,
          x: original.position.x + 20,
          y: original.position.y + 20,
        },
      };
    }).filter(Boolean) as TemplateElement[];

    onTemplateChange({
      ...template,
      elements: [...template.elements, ...newElements],
      updatedAt: now,
    });
    setSelectedElementIds(newElements.map(el => el.id));
  }, [template, selectedElementIds, onTemplateChange]);

  const selectedElement = selectedElementIds.length === 1 
    ? template.elements.find(el => el.id === selectedElementIds[0])
    : null;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 bg-white border-b">
        {/* Left: Add elements */}
        <div className="flex items-center gap-1">
          <span className="text-xs text-gray-500 mr-2">Add:</span>
          
          {/* Placeholder types dropdown */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 px-2" title="Add Placeholder">
                <Type className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-white">
              <DropdownMenuLabel>Placeholders (Editable on slides)</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleAddElement('text', 'title')}>
                <Type className="h-4 w-4 mr-2" /> Title Placeholder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAddElement('text', 'subtitle')}>
                <Type className="h-4 w-4 mr-2" /> Subtitle Placeholder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAddElement('text', 'content')}>
                <Type className="h-4 w-4 mr-2" /> Content Placeholder
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAddElement('text', 'text')}>
                <Type className="h-4 w-4 mr-2" /> Text Box
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuLabel>Static Elements (Locked on slides)</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleAddElement('text', 'footer', true)}>
                <Type className="h-4 w-4 mr-2" /> Static Text
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => handleAddElement('image', 'logo', true)}
            title="Add Logo"
          >
            <Building2 className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => handleAddElement('image', 'image')}
            title="Add Image Placeholder"
          >
            <Image className="h-4 w-4" />
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="h-8 px-2" title="Add Shape">
                <Square className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="bg-white">
              <DropdownMenuItem onClick={() => handleAddElement('shape')}>
                <Square className="h-4 w-4 mr-2" /> Rectangle
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAddElement('shape')}>
                <Circle className="h-4 w-4 mr-2" /> Circle
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleAddElement('shape')}>
                <Minus className="h-4 w-4 mr-2" /> Line
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="w-px h-6 bg-gray-200 mx-2" />

          {/* Selection actions */}
          {selectedElementIds.length > 0 && (
            <>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={() => handleToggleLock(selectedElementIds[0])}
                title={selectedElement?.locked ? 'Unlock' : 'Lock'}
              >
                {selectedElement?.locked ? (
                  <Lock className="h-4 w-4 text-blue-600" />
                ) : (
                  <Unlock className="h-4 w-4" />
                )}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2"
                onClick={handleDuplicateSelected}
                title="Duplicate"
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 px-2 text-red-600 hover:text-red-700"
                onClick={handleDeleteSelected}
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>

        {/* Center: Template name */}
        <div className="flex items-center gap-2">
          {editingName ? (
            <Input
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              onBlur={handleNameSave}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSave()}
              className="h-8 w-48 text-center"
              autoFocus
            />
          ) : (
            <button
              onClick={() => setEditingName(true)}
              className="text-sm font-medium hover:bg-gray-100 px-3 py-1 rounded"
            >
              {template.name}
            </button>
          )}
        </div>

        {/* Right: View controls */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className={`h-8 px-2 ${showGrid ? 'bg-black/5' : ''}`}
            onClick={() => setShowGrid(!showGrid)}
            title={showGrid ? 'Hide Grid' : 'Show Grid'}
          >
            {showGrid ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
            <span className="ml-1 text-xs">Grid</span>
          </Button>

          <div className="w-px h-6 bg-gray-200 mx-1" />

          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => setZoom(Math.max(0.25, zoom - 0.1))}
            disabled={zoom <= 0.25}
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          <span className="text-xs w-12 text-center">{Math.round(zoom * 100)}%</span>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2"
            onClick={() => setZoom(Math.min(2, zoom + 0.1))}
            disabled={zoom >= 2}
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Canvas Area */}
      <div 
        className="flex-1 overflow-auto bg-gray-100 p-8"
        onClick={handleCanvasClick}
      >
        <div
          ref={canvasRef}
          className="relative mx-auto bg-white shadow-lg"
          style={{
            width: template.width * zoom,
            height: template.height * zoom,
          }}
        >
          {/* Grid overlay */}
          {showGrid && (
            <div 
              className="absolute inset-0 pointer-events-none"
              style={{
                backgroundImage: `
                  linear-gradient(to right, #e5e7eb 1px, transparent 1px),
                  linear-gradient(to bottom, #e5e7eb 1px, transparent 1px)
                `,
                backgroundSize: `${(template.width / 12) * zoom}px ${(template.height / 9) * zoom}px`,
              }}
            />
          )}

          {/* Elements */}
          {template.elements.map((element) => (
            <TemplateElementComponent
              key={element.id}
              element={element}
              zoom={zoom}
              isSelected={selectedElementIds.includes(element.id)}
              isEditing={editingElementId === element.id}
              onSelect={() => handleElementSelect(element.id)}
              onDoubleClick={() => handleElementDoubleClick(element.id)}
              onUpdate={(updates) => handleElementUpdate(element.id, updates)}
              onStopEditing={() => setEditingElementId(null)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

interface TemplateElementComponentProps {
  element: TemplateElement;
  zoom: number;
  isSelected: boolean;
  isEditing: boolean;
  onSelect: () => void;
  onDoubleClick: () => void;
  onUpdate: (updates: Partial<TemplateElement>) => void;
  onStopEditing: () => void;
}

function TemplateElementComponent({
  element,
  zoom,
  isSelected,
  isEditing,
  onSelect,
  onDoubleClick,
  onUpdate,
  onStopEditing,
}: TemplateElementComponentProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [initialPos, setInitialPos] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [hasMoved, setHasMoved] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Focus textarea when editing starts
  useEffect(() => {
    if (isEditing && textareaRef.current) {
      textareaRef.current.focus();
      textareaRef.current.select();
    }
  }, [isEditing]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (isEditing) return; // Don't start drag when editing text
    e.stopPropagation();
    e.preventDefault();
    onSelect();
    setIsDragging(true);
    setHasMoved(false);
    setDragStart({ x: e.clientX, y: e.clientY });
    setInitialPos({
      x: element.position.x,
      y: element.position.y,
      width: element.position.width,
      height: element.position.height,
    });
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (element.type === 'text') {
      onDoubleClick();
    }
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsResizing(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    setInitialPos({
      x: element.position.x,
      y: element.position.y,
      width: element.position.width,
      height: element.position.height,
    });
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const content = element.content as TextContent;
    onUpdate({
      content: { ...content, text: e.target.value },
      placeholderText: e.target.value,
    });
  };

  const handleTextBlur = () => {
    onStopEditing();
  };

  const handleTextKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onStopEditing();
    }
  };

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const dx = (e.clientX - dragStart.x) / zoom;
      const dy = (e.clientY - dragStart.y) / zoom;

      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) {
        setHasMoved(true);
      }

      if (isDragging) {
        onUpdate({
          position: {
            ...element.position,
            x: Math.max(0, initialPos.x + dx),
            y: Math.max(0, initialPos.y + dy),
          },
        });
      } else if (isResizing) {
        onUpdate({
          position: {
            ...element.position,
            width: Math.max(50, initialPos.width + dx),
            height: Math.max(30, initialPos.height + dy),
          },
        });
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, dragStart, initialPos, zoom, element.position, onUpdate]);

  const content = element.content as TextContent;

  return (
    <div
      className={`absolute ${isEditing ? 'cursor-text' : 'cursor-move'} ${
        isSelected ? 'ring-2 ring-blue-500 z-50' : ''
      } ${
        element.locked 
          ? 'border-2 border-blue-400 bg-blue-50/50' 
          : 'border-2 border-dashed border-gray-300 bg-gray-50/50 hover:border-blue-300'
      }`}
      style={{
        left: element.position.x * zoom,
        top: element.position.y * zoom,
        width: element.position.width * zoom,
        height: element.position.height * zoom,
        zIndex: isSelected ? 100 : element.zIndex,
      }}
      onMouseDown={handleMouseDown}
      onDoubleClick={handleDoubleClick}
    >
      {/* Lock indicator */}
      {element.locked && (
        <div className="absolute -top-2 -right-2 bg-blue-500 rounded-full p-0.5 z-10">
          <Lock className="h-3 w-3 text-white" />
        </div>
      )}

      {/* Content */}
      {isEditing ? (
        <textarea
          ref={textareaRef}
          className="w-full h-full p-2 resize-none border-none outline-none bg-white"
          style={{
            fontSize: Math.max(12, (content?.fontSize || 16) * zoom * 0.5),
            fontWeight: content?.fontWeight || 'normal',
            textAlign: content?.textAlign || 'left',
            color: content?.color || '#000',
          }}
          value={content?.text || ''}
          onChange={handleTextChange}
          onBlur={handleTextBlur}
          onKeyDown={handleTextKeyDown}
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <div 
          className="w-full h-full flex items-center justify-center p-2 overflow-hidden select-none"
          style={{
            fontSize: Math.max(10, (content?.fontSize || 16) * zoom * 0.5),
            fontWeight: content?.fontWeight || 'normal',
            textAlign: content?.textAlign || 'center',
            color: content?.color || '#666',
          }}
        >
          {content?.text || element.placeholderText || element.name}
        </div>
      )}

      {/* Placeholder type label */}
      {!isEditing && (
        <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[8px] px-1 py-0.5 text-center pointer-events-none">
          {element.placeholderType || element.type}
          {element.locked && ' (locked)'}
        </div>
      )}

      {/* Resize handle */}
      {isSelected && !isEditing && (
        <div
          className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 cursor-se-resize rounded-sm"
          onMouseDown={handleResizeMouseDown}
        />
      )}

      {/* Selection handles */}
      {isSelected && !isEditing && (
        <>
          <div className="absolute -top-1 -left-1 w-2 h-2 bg-blue-500 rounded-sm" />
          <div className="absolute -top-1 -right-1 w-2 h-2 bg-blue-500 rounded-sm" />
          <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-blue-500 rounded-sm" />
        </>
      )}
    </div>
  );
}
