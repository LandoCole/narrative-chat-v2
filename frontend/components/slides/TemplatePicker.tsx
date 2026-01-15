'use client';

import { useState, useEffect } from 'react';
import { X, Layout, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  SlideTemplate, 
  getDefaultTemplates,
} from '@/lib/slideTypes';

interface TemplatePickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTemplate: (template: SlideTemplate) => void;
  threadId: string;
}

export function TemplatePicker({
  isOpen,
  onClose,
  onSelectTemplate,
  threadId,
}: TemplatePickerProps) {
  const [templates, setTemplates] = useState<SlideTemplate[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      loadTemplates();
    }
  }, [isOpen, threadId]);

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const response = await fetch(`http://localhost:8000/api/threads/${threadId}/design`);
      if (response.ok) {
        const data = await response.json();
        if (data.templates && data.templates.length > 0) {
          setTemplates(data.templates);
        } else {
          setTemplates(getDefaultTemplates());
        }
      } else {
        setTemplates(getDefaultTemplates());
      }
    } catch (error) {
      console.error('Error loading templates:', error);
      setTemplates(getDefaultTemplates());
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="bg-white rounded-lg shadow-xl w-[800px] max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <div>
            <h2 className="text-lg font-semibold">Choose a Template</h2>
            <p className="text-sm text-gray-500">Select a layout for your new slide</p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <span className="text-gray-500">Loading templates...</span>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-4">
              {templates.map((template) => (
                <TemplateCard
                  key={template.id}
                  template={template}
                  onClick={() => {
                    onSelectTemplate(template);
                    onClose();
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t bg-gray-50">
          <span className="text-xs text-gray-500">
            Customize templates in the Design tab
          </span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}

interface TemplateCardProps {
  template: SlideTemplate;
  onClick: () => void;
}

function TemplateCard({ template, onClick }: TemplateCardProps) {
  const lockedCount = template.elements.filter(el => el.locked).length;

  return (
    <button
      onClick={onClick}
      className="group text-left rounded-lg border-2 border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-all overflow-hidden"
    >
      {/* Thumbnail Preview */}
      <div className="aspect-video bg-white relative overflow-hidden border-b">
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
              >
                <span className="text-[6px] text-gray-400 p-0.5 block truncate">
                  {element.placeholderType || element.type}
                </span>
              </div>
            );
          })}
        </div>
        
        {/* Default badge */}
        {template.isDefault && (
          <div className="absolute top-1 left-1 px-1.5 py-0.5 bg-gray-800 text-white text-[8px] rounded">
            Default
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-3">
        <div className="flex items-center gap-2">
          <Layout className="h-4 w-4 text-gray-400" />
          <span className="font-medium text-sm">{template.name}</span>
        </div>
        {template.description && (
          <p className="text-xs text-gray-500 mt-1">{template.description}</p>
        )}
        <div className="flex items-center gap-3 mt-2 text-[10px] text-gray-400">
          <span>{template.elements.length} elements</span>
          {lockedCount > 0 && (
            <span className="flex items-center gap-0.5">
              <Lock className="h-2.5 w-2.5" />
              {lockedCount} locked
            </span>
          )}
        </div>
      </div>
    </button>
  );
}
