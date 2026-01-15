'use client';

import { useRef, useEffect } from 'react';
import { Slide } from '@/lib/slideTypes';
import { Trash2, Copy, MoreVertical } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface SlideThumbnailProps {
  slide: Slide;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
}

export function SlideThumbnail({
  slide,
  index,
  isActive,
  onSelect,
  onDelete,
  onDuplicate,
}: SlideThumbnailProps) {
  const thumbnailRef = useRef<HTMLDivElement>(null);

  // Scroll into view when active
  useEffect(() => {
    if (isActive && thumbnailRef.current) {
      thumbnailRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }
  }, [isActive]);

  // Calculate thumbnail scale - sized to fit sidebar with padding
  const thumbnailWidth = 140;
  const scale = thumbnailWidth / slide.width;
  const thumbnailHeight = slide.height * scale;

  return (
    <div
      ref={thumbnailRef}
      className="group relative flex-shrink-0 cursor-pointer transition-all"
      onClick={onSelect}
    >
      {/* Slide number badge */}
      <div className="absolute -top-2 -left-2 z-10 flex items-center justify-center w-6 h-6 bg-gray-800 text-white text-xs font-medium rounded-full">
        {index + 1}
      </div>

      {/* Thumbnail container */}
      <div
        className={`relative overflow-hidden bg-white border rounded shadow-sm transition-all ${
          isActive
            ? 'ring-2 ring-blue-500 ring-offset-2'
            : 'hover:ring-2 hover:ring-gray-300 hover:ring-offset-1'
        }`}
        style={{
          width: thumbnailWidth,
          height: thumbnailHeight,
        }}
      >
        {/* Scaled slide preview */}
        <div
          className="origin-top-left pointer-events-none"
          style={{
            width: slide.width,
            height: slide.height,
            transform: `scale(${scale})`,
            backgroundColor: slide.theme.background,
          }}
        >
          {/* Render simplified element previews */}
          {slide.elements.map((element) => (
            <div
              key={element.id}
              className="absolute"
              style={{
                left: element.position.x,
                top: element.position.y,
                width: element.position.width,
                height: element.position.height,
                backgroundColor:
                  element.type === 'chart'
                    ? '#e0f2fe'
                    : element.type === 'text'
                    ? 'transparent'
                    : element.type === 'image'
                    ? '#f3f4f6'
                    : element.type === 'shape'
                    ? '#e5e7eb'
                    : '#f9fafb',
                border: element.type === 'chart' ? '1px solid #7dd3fc' : 'none',
                borderRadius: 4,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 8,
                color: '#6b7280',
                overflow: 'hidden',
              }}
            >
              {element.type === 'text' && (
                <span
                  style={{
                    fontSize: Math.max(8, ((element.content as any).fontSize || 24) * 0.3),
                    color: (element.content as any).color || '#000',
                    textAlign: (element.content as any).textAlign || 'left',
                    width: '100%',
                    padding: 4,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {(element.content as any).text?.substring(0, 50)}
                </span>
              )}
              {element.type === 'chart' && (
                <span className="text-blue-400">📊</span>
              )}
              {element.type === 'image' && (
                <span className="text-gray-400">🖼️</span>
              )}
            </div>
          ))}

          {/* Empty slide indicator */}
          {slide.elements.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center text-gray-300">
              <span style={{ fontSize: 24 }}>Empty</span>
            </div>
          )}
        </div>

        {/* Hover overlay with actions */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
      </div>

      {/* Slide title */}
      <div className="mt-1 px-1 flex items-center justify-between">
        <span className="text-xs text-gray-600 truncate max-w-[120px]">
          {slide.title}
        </span>

        {/* Actions dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              className="p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-100 rounded transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreVertical className="w-3 h-3 text-gray-500" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDuplicate(); }}>
              <Copy className="w-4 h-4 mr-2" />
              Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-red-600"
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
