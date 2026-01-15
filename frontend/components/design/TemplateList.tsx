'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Plus, 
  Copy, 
  Trash2, 
  MoreVertical,
  Layout,
  Lock,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { SlideTemplate } from '@/lib/slideTypes';

interface TemplateListProps {
  templates: SlideTemplate[];
  activeTemplateIndex: number;
  onTemplateSelect: (index: number) => void;
  onTemplateAdd: () => void;
  onTemplateDelete: (index: number) => void;
  onTemplateDuplicate: (index: number) => void;
}

export function TemplateList({
  templates,
  activeTemplateIndex,
  onTemplateSelect,
  onTemplateAdd,
  onTemplateDelete,
  onTemplateDuplicate,
}: TemplateListProps) {
  return (
    <div className="w-64 bg-white border-r flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <h3 className="text-sm font-semibold text-gray-700">Templates</h3>
        <Button
          variant="ghost"
          size="sm"
          className="h-7 w-7 p-0"
          onClick={onTemplateAdd}
          title="Add Template"
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      {/* Template List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {templates.map((template, index) => (
          <TemplateItem
            key={template.id}
            template={template}
            isActive={index === activeTemplateIndex}
            onClick={() => onTemplateSelect(index)}
            onDuplicate={() => onTemplateDuplicate(index)}
            onDelete={() => onTemplateDelete(index)}
            canDelete={templates.length > 1}
          />
        ))}
      </div>

      {/* Footer */}
      <div className="p-3 border-t">
        <Button
          variant="outline"
          size="sm"
          className="w-full"
          onClick={onTemplateAdd}
        >
          <Plus className="h-4 w-4 mr-2" />
          New Template
        </Button>
      </div>
    </div>
  );
}

interface TemplateItemProps {
  template: SlideTemplate;
  isActive: boolean;
  onClick: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  canDelete: boolean;
}

function TemplateItem({
  template,
  isActive,
  onClick,
  onDuplicate,
  onDelete,
  canDelete,
}: TemplateItemProps) {
  const lockedCount = template.elements.filter(el => el.locked).length;

  return (
    <div
      className={`group relative rounded-lg border-2 transition-all cursor-pointer ${
        isActive
          ? 'border-blue-500 bg-blue-50'
          : 'border-transparent hover:border-gray-200 hover:bg-gray-50'
      }`}
      onClick={onClick}
    >
      {/* Thumbnail Preview */}
      <div className="aspect-video bg-white rounded-t border-b relative overflow-hidden">
        {/* Mini preview of template layout */}
        <div className="absolute inset-2">
          {template.elements.map((element) => {
            const left = (element.position.x / template.width) * 100;
            const top = (element.position.y / template.height) * 100;
            const width = (element.position.width / template.width) * 100;
            const height = (element.position.height / template.height) * 100;
            
            return (
              <div
                key={element.id}
                className={`absolute rounded-sm ${
                  element.locked 
                    ? 'bg-blue-100 border border-blue-300' 
                    : 'bg-gray-100 border border-dashed border-gray-300'
                }`}
                style={{
                  left: `${left}%`,
                  top: `${top}%`,
                  width: `${width}%`,
                  height: `${height}%`,
                }}
              />
            );
          })}
        </div>
        
        {/* Layout type badge */}
        {template.isDefault && (
          <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-gray-800 text-white text-[8px] rounded">
            Default
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 min-w-0">
            <Layout className="h-3 w-3 text-gray-400 flex-shrink-0" />
            <span className="text-xs font-medium truncate">{template.name}</span>
          </div>
          
          {/* Actions */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="bg-white">
              <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onDuplicate(); }}>
                <Copy className="h-4 w-4 mr-2" />
                Duplicate
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem 
                onClick={(e) => { e.stopPropagation(); onDelete(); }}
                disabled={!canDelete}
                className="text-red-600"
              >
                <Trash2 className="h-4 w-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        
        {/* Element count */}
        <div className="flex items-center gap-2 mt-1 text-[10px] text-gray-400">
          <span>{template.elements.length} elements</span>
          {lockedCount > 0 && (
            <span className="flex items-center gap-0.5">
              <Lock className="h-2.5 w-2.5" />
              {lockedCount} locked
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
