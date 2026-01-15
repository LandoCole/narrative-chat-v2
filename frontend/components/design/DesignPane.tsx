'use client';

import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { 
  Settings,
  Loader2,
} from 'lucide-react';
import { 
  SlideTemplate, 
  PresentationStyles,
  getDefaultTemplates,
  createDefaultPresentationStyles,
} from '@/lib/slideTypes';
import { TemplateEditor } from './TemplateEditor';
import { TemplateList } from './TemplateList';
import { DesignSettingsDialog } from './DesignSettingsDialog';

interface DesignPaneProps {
  threadId: string;
}

export function DesignPane({ threadId }: DesignPaneProps) {
  const [templates, setTemplates] = useState<SlideTemplate[]>([]);
  const [styles, setStyles] = useState<PresentationStyles>(createDefaultPresentationStyles);
  const [activeTemplateIndex, setActiveTemplateIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [showDesignSettings, setShowDesignSettings] = useState(false);

  // Load templates and styles from API
  useEffect(() => {
    loadDesignData();
  }, [threadId]);

  const loadDesignData = async () => {
    setLoading(true);
    try {
      // Try to load from API
      const response = await fetch(`http://localhost:8000/api/threads/${threadId}/design`);
      if (response.ok) {
        const data = await response.json();
        if (data.templates && data.templates.length > 0) {
          setTemplates(data.templates);
        } else {
          // Use default templates if none exist
          setTemplates(getDefaultTemplates());
        }
        if (data.styles) {
          setStyles(data.styles);
        }
      } else {
        // Use defaults if API fails
        setTemplates(getDefaultTemplates());
      }
    } catch (error) {
      console.error('Error loading design data:', error);
      setTemplates(getDefaultTemplates());
    } finally {
      setLoading(false);
    }
  };

  const saveDesignData = useCallback(async (newTemplates: SlideTemplate[], newStyles: PresentationStyles) => {
    try {
      await fetch(`http://localhost:8000/api/threads/${threadId}/design`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ templates: newTemplates, styles: newStyles }),
      });
    } catch (error) {
      console.error('Error saving design data:', error);
    }
  }, [threadId]);

  const handleTemplateChange = useCallback((updatedTemplate: SlideTemplate) => {
    const newTemplates = templates.map((t, i) => 
      i === activeTemplateIndex ? updatedTemplate : t
    );
    setTemplates(newTemplates);
    saveDesignData(newTemplates, styles);
  }, [templates, activeTemplateIndex, styles, saveDesignData]);

  const handleAddTemplate = useCallback(() => {
    const now = new Date().toISOString();
    const newTemplate: SlideTemplate = {
      id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: `Custom Template ${templates.length + 1}`,
      layoutType: 'custom',
      description: 'Custom template',
      aspectRatio: '16:9',
      width: 1920,
      height: 1080,
      elements: [],
      isCustom: true,
      createdAt: now,
      updatedAt: now,
    };
    const newTemplates = [...templates, newTemplate];
    setTemplates(newTemplates);
    setActiveTemplateIndex(newTemplates.length - 1);
    saveDesignData(newTemplates, styles);
  }, [templates, styles, saveDesignData]);

  const handleDeleteTemplate = useCallback((index: number) => {
    if (templates.length <= 1) return;
    const newTemplates = templates.filter((_, i) => i !== index);
    setTemplates(newTemplates);
    if (activeTemplateIndex >= index && activeTemplateIndex > 0) {
      setActiveTemplateIndex(activeTemplateIndex - 1);
    }
    saveDesignData(newTemplates, styles);
  }, [templates, activeTemplateIndex, styles, saveDesignData]);

  const handleDuplicateTemplate = useCallback((index: number) => {
    const templateToDuplicate = templates[index];
    const now = new Date().toISOString();
    const duplicatedTemplate: SlideTemplate = {
      ...templateToDuplicate,
      id: `template_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: `${templateToDuplicate.name} (Copy)`,
      isDefault: false,
      isCustom: true,
      createdAt: now,
      updatedAt: now,
      elements: templateToDuplicate.elements.map(el => ({
        ...el,
        id: `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      })),
    };
    const newTemplates = [...templates];
    newTemplates.splice(index + 1, 0, duplicatedTemplate);
    setTemplates(newTemplates);
    setActiveTemplateIndex(index + 1);
    saveDesignData(newTemplates, styles);
  }, [templates, styles, saveDesignData]);

  const handleStylesChange = useCallback((newStyles: PresentationStyles) => {
    setStyles(newStyles);
    saveDesignData(templates, newStyles);
  }, [templates, saveDesignData]);

  const activeTemplate = templates[activeTemplateIndex];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
          <span className="text-sm text-gray-500">Loading design settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full bg-gray-50">
      {/* Template list sidebar */}
      <TemplateList
        templates={templates}
        activeTemplateIndex={activeTemplateIndex}
        onTemplateSelect={setActiveTemplateIndex}
        onTemplateAdd={handleAddTemplate}
        onTemplateDelete={handleDeleteTemplate}
        onTemplateDuplicate={handleDuplicateTemplate}
      />

      {/* Main editor area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-4 py-2 bg-white border-b">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-gray-700">Design Settings</span>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-8"
              onClick={() => setShowDesignSettings(true)}
            >
              <Settings className="h-4 w-4 mr-2" />
              Design Settings
            </Button>
          </div>
        </div>

        {/* Template Editor */}
        {activeTemplate && (
          <TemplateEditor
            template={activeTemplate}
            styles={styles}
            onTemplateChange={handleTemplateChange}
          />
        )}

        {/* Status bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-white border-t text-xs text-gray-500">
          <div>
            Template {activeTemplateIndex + 1} of {templates.length} • {activeTemplate?.elements.length || 0} element{(activeTemplate?.elements.length || 0) !== 1 ? 's' : ''}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-green-600">● Auto-saving</span>
            <span>{activeTemplate?.width} × {activeTemplate?.height}px</span>
          </div>
        </div>
      </div>

      {/* Design Settings Dialog */}
      <DesignSettingsDialog
        isOpen={showDesignSettings}
        onClose={() => setShowDesignSettings(false)}
        styles={styles}
        onStylesChange={handleStylesChange}
      />
    </div>
  );
}
