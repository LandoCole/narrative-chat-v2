'use client';

import { useState } from 'react';
import { TextControl } from './controls/TextControl';
import { SelectControl } from './controls/SelectControl';
import { SliderControl } from './controls/SliderControl';
import { ToggleControl } from './controls/ToggleControl';
import { NumberControl } from './controls/NumberControl';

interface EditControl {
  id: string;
  type: 'text' | 'number' | 'select' | 'toggle' | 'slider';
  label: string;
  value: any;
  category: string;
  options?: string[];
  min?: number;
  max?: number;
  step?: number;
  description?: string;
}

interface EditDrawerProps {
  controls: EditControl[];
  categories: string[];
  onControlChange: (controlId: string, newValue: any) => void;
  onReset: () => void;
  onExport?: () => void;
  onSave?: () => void;
}

export function EditDrawer({
  controls,
  categories,
  onControlChange,
  onReset,
  onExport,
  onSave,
}: EditDrawerProps) {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(
    new Set(['labels', 'style']) // Default expanded
  );

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      labels: '📝',
      style: '🎨',
      colors: '🌈',
      axes: '📐',
      layout: '📏',
    };
    return icons[category] || '⚙️';
  };

  const getCategoryTitle = (category: string) => {
    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  const renderControl = (control: EditControl) => {
    const commonProps = {
      id: control.id,
      label: control.label,
      value: control.value,
      onChange: (value: any) => onControlChange(control.id, value),
      description: control.description,
    };

    switch (control.type) {
      case 'text':
        return <TextControl key={control.id} {...commonProps} />;
      
      case 'number':
        return (
          <NumberControl
            key={control.id}
            {...commonProps}
            min={control.min}
            max={control.max}
            step={control.step}
          />
        );
      
      case 'select':
        return (
          <SelectControl
            key={control.id}
            {...commonProps}
            options={control.options || []}
          />
        );
      
      case 'toggle':
        return <ToggleControl key={control.id} {...commonProps} />;
      
      case 'slider':
        return (
          <SliderControl
            key={control.id}
            {...commonProps}
            min={control.min || 0}
            max={control.max || 1}
            step={control.step || 0.1}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="bg-white border-t border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">✏️ Edit Chart</h3>
        <div className="flex gap-2">
          <button
            onClick={onReset}
            className="px-3 py-1.5 text-sm text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
          >
            Reset
          </button>
          {onExport && (
            <button
              onClick={onExport}
              className="px-3 py-1.5 text-sm text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors"
            >
              Export PNG
            </button>
          )}
          {onSave && (
            <button
              onClick={onSave}
              className="px-3 py-1.5 text-sm text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            >
              Save
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        {categories.map((category) => {
          const categoryControls = controls.filter((c) => c.category === category);
          if (categoryControls.length === 0) return null;

          const isExpanded = expandedCategories.has(category);

          return (
            <div key={category} className="border border-gray-200 rounded-lg overflow-hidden">
              <button
                onClick={() => toggleCategory(category)}
                className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{getCategoryIcon(category)}</span>
                  <span className="font-medium text-gray-900">
                    {getCategoryTitle(category)}
                  </span>
                  <span className="text-sm text-gray-500">
                    ({categoryControls.length})
                  </span>
                </div>
                <span className="text-gray-400">
                  {isExpanded ? '▼' : '▶'}
                </span>
              </button>

              {isExpanded && (
                <div className="p-4 space-y-4 bg-white">
                  {categoryControls.map(renderControl)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {controls.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          <p>No editing controls available</p>
        </div>
      )}
    </div>
  );
}
