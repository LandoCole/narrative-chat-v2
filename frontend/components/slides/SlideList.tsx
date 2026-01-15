'use client';

import { useState, useCallback } from 'react';
import { 
  Slide, 
  SlideTemplate, 
  SlideElement,
  createDefaultSlide,
} from '@/lib/slideTypes';
import { SlideThumbnail } from './SlideThumbnail';
import { TemplatePicker } from './TemplatePicker';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, ChevronLeft, ChevronRight, PanelLeftClose, PanelLeftOpen } from 'lucide-react';

interface SlideListProps {
  slides: Slide[];
  activeSlideIndex: number;
  threadId: string;
  onSlideSelect: (index: number) => void;
  onSlideAdd: (slide: Slide) => void;
  onSlideDelete: (index: number) => void;
  onSlideDuplicate: (index: number) => void;
  onSlidesReorder: (fromIndex: number, toIndex: number) => void;
  orientation?: 'vertical' | 'horizontal';
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function SlideList({
  slides,
  activeSlideIndex,
  threadId,
  onSlideSelect,
  onSlideAdd,
  onSlideDelete,
  onSlideDuplicate,
  onSlidesReorder,
  orientation = 'vertical',
  collapsed = false,
  onToggleCollapse,
}: SlideListProps) {
  const [showTemplatePicker, setShowTemplatePicker] = useState(false);

  // Handle adding a new slide from template
  const handleAddSlideFromTemplate = useCallback((template: SlideTemplate) => {
    const now = new Date().toISOString();
    const slideId = `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Convert template elements to slide elements
    const elements: SlideElement[] = template.elements.map(templateEl => ({
      id: `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: templateEl.type,
      content: { ...templateEl.content },
      position: { ...templateEl.position },
      style: { ...templateEl.style },
      zIndex: templateEl.zIndex,
      locked: templateEl.locked,
      visible: templateEl.visible,
      name: templateEl.name,
      createdAt: now,
      updatedAt: now,
      // Link to template element for inheritance
      templateElementId: templateEl.id,
      isOverridden: false,
    } as SlideElement & { templateElementId?: string; isOverridden?: boolean }));

    const newSlide: Slide = {
      id: slideId,
      threadId,
      templateId: template.id,
      title: `Slide ${slides.length + 1}`,
      aspectRatio: template.aspectRatio,
      mode: 'presentation',
      width: template.width,
      height: template.height,
      grid: {
        enabled: true,
        columns: 12,
        rows: 9,
        gap: 16,
        snap: true,
      },
      elements,
      filters: [],
      theme: {
        name: 'default',
        background: template.background?.color || '#ffffff',
        foreground: '#000000',
      },
      position: slides.length,
      createdAt: now,
      updatedAt: now,
    };

    onSlideAdd(newSlide);
  }, [threadId, slides.length, onSlideAdd]);

  // Handle adding a blank slide (quick add)
  const handleAddBlankSlide = useCallback(() => {
    const newSlide = createDefaultSlide(threadId);
    newSlide.position = slides.length;
    newSlide.title = `Slide ${slides.length + 1}`;
    onSlideAdd(newSlide);
  }, [threadId, slides.length, onSlideAdd]);

  // Handle delete with confirmation
  const handleDelete = useCallback((index: number) => {
    if (slides.length <= 1) {
      alert('Cannot delete the last slide');
      return;
    }
    
    const confirmed = window.confirm(
      `Delete "${slides[index].title}"? This cannot be undone.`
    );
    
    if (confirmed) {
      onSlideDelete(index);
    }
  }, [slides, onSlideDelete]);

  // Navigate to previous slide
  const handlePrevSlide = useCallback(() => {
    if (activeSlideIndex > 0) {
      onSlideSelect(activeSlideIndex - 1);
    }
  }, [activeSlideIndex, onSlideSelect]);

  // Navigate to next slide
  const handleNextSlide = useCallback(() => {
    if (activeSlideIndex < slides.length - 1) {
      onSlideSelect(activeSlideIndex + 1);
    }
  }, [activeSlideIndex, slides.length, onSlideSelect]);

  // Vertical layout (sidebar)
  if (orientation === 'vertical') {
    // Collapsed state - show minimal bar
    if (collapsed) {
      return (
        <div className="flex flex-col h-full bg-gray-50 border-r w-10">
          <div className="flex flex-col items-center py-2 gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 hover:bg-black/5"
              onClick={onToggleCollapse}
              title="Expand slides panel"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </Button>
            <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium">
              {slides.length}
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 hover:bg-black/5"
              onClick={() => setShowTemplatePicker(true)}
              title="Add new slide"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          <TemplatePicker
            isOpen={showTemplatePicker}
            onClose={() => setShowTemplatePicker(false)}
            onSelectTemplate={handleAddSlideFromTemplate}
            threadId={threadId}
          />
        </div>
      );
    }

    return (
      <div className="flex flex-col h-full bg-gray-50 border-r w-[200px]">
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b bg-white">
          <span className="text-sm font-medium text-gray-700">
            Slides ({slides.length})
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 px-2 hover:bg-black/5"
              onClick={() => setShowTemplatePicker(true)}
              title="Add new slide"
            >
              <Plus className="h-4 w-4" />
            </Button>
            {onToggleCollapse && (
              <Button
                variant="ghost"
                size="sm"
                className="h-7 w-7 p-0 hover:bg-black/5"
                onClick={onToggleCollapse}
                title="Collapse slides panel"
              >
                <PanelLeftClose className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Slide thumbnails */}
        <ScrollArea className="flex-1">
          <div className="flex flex-col gap-4 p-3 pt-4 pl-4">
            {slides.map((slide, index) => (
              <SlideThumbnail
                key={slide.id}
                slide={slide}
                index={index}
                isActive={index === activeSlideIndex}
                onSelect={() => onSlideSelect(index)}
                onDelete={() => handleDelete(index)}
                onDuplicate={() => onSlideDuplicate(index)}
              />
            ))}
          </div>
        </ScrollArea>

        {/* Navigation footer */}
        <div className="flex items-center justify-between px-3 py-2 border-t bg-white">
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2"
            onClick={handlePrevSlide}
            disabled={activeSlideIndex === 0}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <span className="text-xs text-gray-500">
            {activeSlideIndex + 1} / {slides.length}
          </span>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2"
            onClick={handleNextSlide}
            disabled={activeSlideIndex === slides.length - 1}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
        <TemplatePicker
          isOpen={showTemplatePicker}
          onClose={() => setShowTemplatePicker(false)}
          onSelectTemplate={handleAddSlideFromTemplate}
          threadId={threadId}
        />
      </div>
    );
  }

  // Horizontal layout (bottom strip)
  return (
    <div className="flex items-center h-[120px] bg-gray-50 border-t">
      {/* Add button */}
      <div className="flex items-center justify-center px-3 border-r h-full">
        <Button
          variant="outline"
          size="sm"
          className="h-16 w-12 flex flex-col gap-1"
          onClick={() => setShowTemplatePicker(true)}
          title="Add new slide"
        >
          <Plus className="h-5 w-5" />
          <span className="text-[10px]">Add</span>
        </Button>
      </div>

      {/* Slide thumbnails */}
      <div className="flex-1 overflow-x-auto">
        <div className="flex items-center gap-4 p-3 min-w-max">
          {slides.map((slide, index) => (
            <SlideThumbnail
              key={slide.id}
              slide={slide}
              index={index}
              isActive={index === activeSlideIndex}
              onSelect={() => onSlideSelect(index)}
              onDelete={() => handleDelete(index)}
              onDuplicate={() => onSlideDuplicate(index)}
            />
          ))}
        </div>
      </div>

      {/* Navigation controls */}
      <div className="flex items-center gap-2 px-4 border-l h-full">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={handlePrevSlide}
          disabled={activeSlideIndex === 0}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm text-gray-600 min-w-[50px] text-center">
          {activeSlideIndex + 1} / {slides.length}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={handleNextSlide}
          disabled={activeSlideIndex === slides.length - 1}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <TemplatePicker
        isOpen={showTemplatePicker}
        onClose={() => setShowTemplatePicker(false)}
        onSelectTemplate={handleAddSlideFromTemplate}
        threadId={threadId}
      />
    </div>
  );
}
