'use client';

import { useEffect, useRef, useState } from 'react';
import * as Plot from '@observablehq/plot';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Link2, Edit3, Save, X, Trash2, AlignLeft, AlignCenter, AlignRight } from 'lucide-react';

interface ChartSpec {
  type: 'bar' | 'line' | 'scatter' | 'area' | 'pie';
  data: any[];
  x: { column: string; label?: string };
  y: { column: string; label?: string };
  color?: { column: string };
  title?: string;
  description?: string;
  alignment?: 'left' | 'center' | 'right';
  width?: number;
  height?: number;
}

interface ChartArtifactProps {
  spec: ChartSpec;
  artifactId?: string;
  onReference?: (artifactId: string, title: string) => void;
  onUpdate?: (artifactId: string, newSpec: ChartSpec) => void;
  onDelete?: (artifactId: string) => void;
}

export function ChartArtifact({ spec, artifactId, onReference, onUpdate, onDelete }: ChartArtifactProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedSpec, setEditedSpec] = useState<ChartSpec>(spec);
  
  const handleReference = () => {
    if (artifactId && onReference) {
      onReference(artifactId, spec.title || 'Chart');
    }
  };
  
  const handleEdit = () => {
    setIsEditing(!isEditing);
  };
  
  const handleSave = async () => {
    if (artifactId && onUpdate) {
      await onUpdate(artifactId, editedSpec);
    }
    setIsEditing(false);
  };
  
  const handleDelete = async () => {
    if (artifactId && onDelete && confirm('Are you sure you want to delete this artifact?')) {
      await onDelete(artifactId);
    }
  };
  
  const handleCancel = () => {
    setEditedSpec(spec);
    setIsEditing(false);
  };
  
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Update editedSpec when spec changes
  useEffect(() => {
    setEditedSpec(spec);
  }, [spec]);
  
  useEffect(() => {
    if (!containerRef.current || !editedSpec.data || editedSpec.data.length === 0) return;
    
    try {
      // Generate chart based on type
      const chart = createChart(editedSpec);
      
      // Clear previous chart
      if (chart && containerRef.current) {
        containerRef.current.innerHTML = '';
        containerRef.current.appendChild(chart);
      }
      
      return () => {
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
        }
      };
    } catch (error) {
      console.error('Error rendering chart:', error);
    }
  }, [editedSpec]);
  
  return (
    <Card className="bg-white relative">
      {(spec.title || spec.description) && (
        <CardHeader>
          {spec.title && <CardTitle className="text-lg">{spec.title}</CardTitle>}
          {spec.description && (
            <CardDescription>{spec.description}</CardDescription>
          )}
        </CardHeader>
      )}
      
      <CardContent className="pb-14">
        <div 
          className={`w-full overflow-x-auto flex ${
            editedSpec.alignment === 'left' ? 'justify-start' : 
            editedSpec.alignment === 'right' ? 'justify-end' : 
            'justify-center'
          }`}
        >
          <div 
            ref={containerRef} 
            style={{
              width: editedSpec.width ? `${editedSpec.width}%` : '100%',
              height: editedSpec.height ? `${editedSpec.height}px` : 'auto'
            }}
          />
        </div>
      </CardContent>
      
      {/* Action Buttons - Bottom Right */}
      {artifactId && (
        <div className="absolute bottom-4 right-4 flex gap-2">
          {onReference && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleReference}
              className="h-8 w-8 p-0"
              title="Reference this chart in your message"
            >
              <Link2 className="h-4 w-4" />
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEdit}
            className="h-8 w-8 p-0"
            title="Edit chart"
          >
            <Edit3 className="h-4 w-4" />
          </Button>
          {onDelete && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
              title="Delete artifact"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      )}
      
      {/* Edit Panel - Expands Downward */}
      {isEditing && (
        <CardContent className="border-t bg-gray-50 pt-4 rounded-b-lg">
          <ChartEditPanel
            spec={editedSpec}
            onChange={setEditedSpec}
            onSave={handleSave}
            onCancel={handleCancel}
          />
        </CardContent>
      )}
    </Card>
  );
}

function createChart(spec: ChartSpec): HTMLElement | null {
  const { type, data, x, y, color } = spec;
  
  // Common plot options
  const baseOptions: any = {
    marginLeft: 60,
    marginBottom: 40,
    grid: true,
    style: {
      fontSize: '12px',
    },
  };
  
  try {
    switch (type) {
      case 'bar':
        return Plot.plot({
          ...baseOptions,
          marks: [
            Plot.barY(data, {
              x: x.column,
              y: y.column,
              fill: color ? color.column : '#3b82f6',
              tip: true,
            }),
            Plot.ruleY([0]),
          ],
          x: { label: x.label || x.column },
          y: { label: y.label || y.column },
          color: color ? { legend: true } : undefined,
        });
        
      case 'line':
        return Plot.plot({
          ...baseOptions,
          marks: [
            Plot.lineY(data, {
              x: x.column,
              y: y.column,
              stroke: color ? color.column : '#3b82f6',
              strokeWidth: 2,
              tip: true,
            }),
            Plot.dot(data, {
              x: x.column,
              y: y.column,
              fill: color ? color.column : '#3b82f6',
              r: 3,
            }),
          ],
          x: { label: x.label || x.column },
          y: { label: y.label || y.column },
          color: color ? { legend: true } : undefined,
        });
        
      case 'scatter':
        return Plot.plot({
          ...baseOptions,
          marks: [
            Plot.dot(data, {
              x: x.column,
              y: y.column,
              fill: color ? color.column : '#3b82f6',
              r: 4,
              tip: true,
            }),
          ],
          x: { label: x.label || x.column },
          y: { label: y.label || y.column },
          color: color ? { legend: true } : undefined,
        });
        
      case 'area':
        return Plot.plot({
          ...baseOptions,
          marks: [
            Plot.areaY(data, {
              x: x.column,
              y: y.column,
              fill: color ? color.column : '#3b82f6',
              fillOpacity: 0.3,
              tip: true,
            }),
            Plot.lineY(data, {
              x: x.column,
              y: y.column,
              stroke: color ? color.column : '#3b82f6',
              strokeWidth: 2,
            }),
          ],
          x: { label: x.label || x.column },
          y: { label: y.label || y.column },
          color: color ? { legend: true } : undefined,
        });
        
      default:
        console.warn(`Unsupported chart type: ${type}`);
        return null;
    }
  } catch (error) {
    console.error('Error creating chart:', error);
    return null;
  }
}

// Chart Edit Panel Component
interface ChartEditPanelProps {
  spec: ChartSpec;
  onChange: (spec: ChartSpec) => void;
  onSave: () => void;
  onCancel: () => void;
}

function ChartEditPanel({ spec, onChange, onSave, onCancel }: ChartEditPanelProps) {
  // Get available columns from data
  const availableColumns = spec.data.length > 0 
    ? Object.keys(spec.data[0]).filter(key => key !== 'x' && key !== 'y')
    : [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-sm">Edit Chart</h4>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onCancel}
            className="h-8"
          >
            <X className="h-3 w-3 mr-1" />
            Cancel
          </Button>
          <Button
            variant="default"
            size="sm"
            onClick={onSave}
            className="h-8"
          >
            <Save className="h-3 w-3 mr-1" />
            Save
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Chart Type */}
        <div className="space-y-2">
          <Label htmlFor="chart-type" className="text-xs">Chart Type</Label>
          <Select
            value={spec.type}
            onValueChange={(value) => onChange({ ...spec, type: value as ChartSpec['type'] })}
          >
            <SelectTrigger id="chart-type" className="h-8 text-xs !bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="bar">Bar Chart</SelectItem>
              <SelectItem value="line">Line Chart</SelectItem>
              <SelectItem value="scatter">Scatter Plot</SelectItem>
              <SelectItem value="area">Area Chart</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="chart-title" className="text-xs">Title</Label>
          <Input
            id="chart-title"
            value={spec.title || ''}
            onChange={(e) => onChange({ ...spec, title: e.target.value })}
            placeholder="Chart title"
            className="h-8 text-xs bg-white"
          />
        </div>

        {/* X Column */}
        <div className="space-y-2">
          <Label htmlFor="x-column" className="text-xs">X-Axis Column</Label>
          <Select
            value={spec.x.column}
            onValueChange={(value) => onChange({ 
              ...spec, 
              x: { ...spec.x, column: value, label: value }
            })}
          >
            <SelectTrigger id="x-column" className="h-8 text-xs !bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableColumns.map(col => (
                <SelectItem key={col} value={col}>{col}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Y Column */}
        <div className="space-y-2">
          <Label htmlFor="y-column" className="text-xs">Y-Axis Column</Label>
          <Select
            value={spec.y.column}
            onValueChange={(value) => onChange({ 
              ...spec, 
              y: { ...spec.y, column: value, label: value }
            })}
          >
            <SelectTrigger id="y-column" className="h-8 text-xs !bg-white">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableColumns.map(col => (
                <SelectItem key={col} value={col}>{col}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* X Label */}
        <div className="space-y-2">
          <Label htmlFor="x-label" className="text-xs">X-Axis Label</Label>
          <Input
            id="x-label"
            value={spec.x.label || spec.x.column}
            onChange={(e) => onChange({ 
              ...spec, 
              x: { ...spec.x, label: e.target.value }
            })}
            placeholder="X-axis label"
            className="h-8 text-xs bg-white"
          />
        </div>

        {/* Y Label */}
        <div className="space-y-2">
          <Label htmlFor="y-label" className="text-xs">Y-Axis Label</Label>
          <Input
            id="y-label"
            value={spec.y.label || spec.y.column}
            onChange={(e) => onChange({ 
              ...spec, 
              y: { ...spec.y, label: e.target.value }
            })}
            placeholder="Y-axis label"
            className="h-8 text-xs bg-white"
          />
        </div>
      </div>

      {/* Description */}
      <div className="space-y-2">
        <Label htmlFor="chart-description" className="text-xs">Description</Label>
        <Input
          id="chart-description"
          value={spec.description || ''}
          onChange={(e) => onChange({ ...spec, description: e.target.value })}
          placeholder="Chart description"
          className="h-8 text-xs bg-white"
        />
      </div>

      {/* Layout Section */}
      <div className="pt-4 border-t space-y-4">
        <h5 className="font-semibold text-xs text-gray-700">Layout & Size</h5>
        
        {/* Alignment */}
        <div className="space-y-2">
          <Label className="text-xs">Chart Alignment</Label>
          <div className="flex gap-2">
            <Button
              type="button"
              variant={spec.alignment === 'left' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onChange({ ...spec, alignment: 'left' })}
              className="flex-1 h-8"
            >
              <AlignLeft className="h-3 w-3 mr-1" />
              Left
            </Button>
            <Button
              type="button"
              variant={!spec.alignment || spec.alignment === 'center' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onChange({ ...spec, alignment: 'center' })}
              className="flex-1 h-8"
            >
              <AlignCenter className="h-3 w-3 mr-1" />
              Center
            </Button>
            <Button
              type="button"
              variant={spec.alignment === 'right' ? 'default' : 'outline'}
              size="sm"
              onClick={() => onChange({ ...spec, alignment: 'right' })}
              className="flex-1 h-8"
            >
              <AlignRight className="h-3 w-3 mr-1" />
              Right
            </Button>
          </div>
        </div>

        {/* Width Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="chart-width" className="text-xs">Width</Label>
            <span className="text-xs text-muted-foreground">{spec.width || 100}%</span>
          </div>
          <input
            id="chart-width"
            type="range"
            min="30"
            max="100"
            step="5"
            value={spec.width || 100}
            onChange={(e) => onChange({ ...spec, width: parseInt(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
          />
        </div>

        {/* Height Slider */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="chart-height" className="text-xs">Height</Label>
            <span className="text-xs text-muted-foreground">{spec.height || 400}px</span>
          </div>
          <input
            id="chart-height"
            type="range"
            min="200"
            max="800"
            step="50"
            value={spec.height || 400}
            onChange={(e) => onChange({ ...spec, height: parseInt(e.target.value) })}
            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
          />
        </div>
      </div>

      <div className="text-xs text-muted-foreground pt-2 border-t">
        💡 <strong>Tip:</strong> For complex edits, use the reference button (🔗) to ask the agent for help!
      </div>
    </div>
  );
}
