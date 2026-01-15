'use client';

import { useEffect, useRef, useState } from 'react';
import * as Plot from '@observablehq/plot';
import { EditDrawer } from './EditDrawer';

interface ObservablePlotSpec {
  mark: string;
  data?: any[];
  // Position channels
  x?: string;
  y?: string;
  x1?: string;
  y1?: string;
  x2?: string;
  y2?: string;
  // Color channels
  stroke?: string;
  fill?: string;
  // Size/text channels
  r?: string;
  text?: string;
  // Style channels
  strokeWidth?: number;
  opacity?: number;
  curve?: string;
  strokeDasharray?: string;
  fillOpacity?: number;
  dx?: number;
  dy?: number;
  fontSize?: number;
  inset?: number;
  // Interactivity
  tip?: boolean;
  // Labels
  title?: string;
  subtitle?: string;
  // Layout
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
  style?: {
    background?: string;
    color?: string;
  };
  // Axes
  xAxis?: {
    label?: string;
    type?: string;
    grid?: boolean;
    tickFormat?: string;
  };
  yAxis?: {
    label?: string;
    grid?: boolean;
    tickFormat?: string;
  };
  // Color scale
  color?: {
    legend?: boolean;
    label?: string;
    scheme?: string;
    domain?: string[];
    range?: string[];
  };
}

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

interface ChartCardProps {
  spec: ObservablePlotSpec;
  data: any[];
  dataSchema?: Record<string, string>;
  pythonCode?: string;
  metadata?: any;
  editControls?: EditControl[];
  editCategories?: string[];
  onSpecChange?: (newSpec: ObservablePlotSpec) => void;
}

export function ChartCard({ 
  spec: initialSpec, 
  data, 
  dataSchema, 
  pythonCode, 
  metadata,
  editControls = [],
  editCategories = [],
  onSpecChange,
}: ChartCardProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [showData, setShowData] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentSpec, setCurrentSpec] = useState<ObservablePlotSpec>(initialSpec);
  const [originalSpec] = useState<ObservablePlotSpec>(initialSpec);

  // Re-render chart when spec changes
  useEffect(() => {
    if (!containerRef.current || !data || data.length === 0) return;

    try {
      // Clear previous chart
      containerRef.current.innerHTML = '';

      // Build mark configuration - include ALL possible channels
      const markConfig: any = {
        // Position channels
        x: currentSpec.x,
        y: currentSpec.y,
        x1: currentSpec.x1,
        y1: currentSpec.y1,
        x2: currentSpec.x2,
        y2: currentSpec.y2,
        // Color channels
        stroke: currentSpec.stroke,
        fill: currentSpec.fill,
        // Size/text channels
        r: currentSpec.r,
        text: currentSpec.text,
        // Style channels
        strokeWidth: currentSpec.strokeWidth,
        opacity: currentSpec.opacity,
        curve: currentSpec.curve,
        strokeDasharray: currentSpec.strokeDasharray,
        fillOpacity: currentSpec.fillOpacity,
        dx: currentSpec.dx,
        dy: currentSpec.dy,
        fontSize: currentSpec.fontSize,
        inset: currentSpec.inset,
        // Interactivity
        tip: currentSpec.tip !== false, // Default to true
      };

      // Remove undefined values
      Object.keys(markConfig).forEach(key => {
        if (markConfig[key] === undefined || markConfig[key] === '') {
          delete markConfig[key];
        }
      });

      // Create marks array
      const marks: any[] = [];
      
      // Add the main mark
      if (Plot[currentSpec.mark as keyof typeof Plot]) {
        marks.push((Plot[currentSpec.mark as keyof typeof Plot] as any)(data, markConfig));
      } else {
        throw new Error(`Unknown mark type: ${currentSpec.mark}`);
      }

      // Map axis types - minimal mapping only for legacy compatibility
      const mapAxisType = (axisConfig: any) => {
        if (!axisConfig) return axisConfig;
        
        const mapped = { ...axisConfig };
        
        // Only map "temporal" to "utc" - everything else should be correct from Agent 3
        if (mapped.type === 'temporal') {
          mapped.type = 'utc';
        }
        
        return mapped;
      };

      // Map color configuration to the appropriate scale
      const mapColorConfig = (colorConfig: any, channelUsed: 'stroke' | 'fill' | 'color') => {
        if (!colorConfig) return undefined;
        
        const mapped: any = {};
        
        // Add legend if specified
        if (colorConfig.legend) {
          mapped.legend = true;
        }
        
        // Add label if specified
        if (colorConfig.label) {
          mapped.label = colorConfig.label;
        }
        
        // Add scheme if specified (and it's valid)
        if (colorConfig.scheme && colorConfig.scheme !== 'categorical') {
          mapped.scheme = colorConfig.scheme;
        }
        
        // Add domain if specified and not empty
        if (colorConfig.domain && colorConfig.domain.length > 0) {
          mapped.domain = colorConfig.domain;
        }
        
        // Add range if specified and not empty
        if (colorConfig.range && colorConfig.range.length > 0) {
          mapped.range = colorConfig.range;
        }
        
        return Object.keys(mapped).length > 0 ? mapped : undefined;
      };

      // Determine which channel is being used for color encoding
      const colorChannel = currentSpec.stroke ? 'stroke' : currentSpec.fill ? 'fill' : 'color';
      
      // Build plot configuration
      const plotConfig: any = {
        marks,
        x: mapAxisType(currentSpec.xAxis),
        y: mapAxisType(currentSpec.yAxis),
        marginLeft: currentSpec.marginLeft || 60,
        marginRight: currentSpec.marginRight || 20,
        marginTop: currentSpec.marginTop || 30,
        marginBottom: currentSpec.marginBottom || 40,
        style: currentSpec.style,
        width: 800,
        height: 500,
      };
      
      // Apply color configuration to the correct scale
      const colorConfig = mapColorConfig(currentSpec.color, colorChannel);
      if (colorConfig) {
        plotConfig[colorChannel] = colorConfig;
      }

      // Render Observable Plot
      const plot = Plot.plot(plotConfig);

      containerRef.current.appendChild(plot);
      setError(null);
    } catch (err) {
      console.error('Error rendering chart:', err);
      setError(err instanceof Error ? err.message : 'Failed to render chart');
    }
  }, [currentSpec, data]);

  // Handle control changes
  const handleControlChange = (controlId: string, newValue: any) => {
    const keys = controlId.split('.');
    
    // Deep clone the spec to avoid mutation issues
    const newSpec = JSON.parse(JSON.stringify(currentSpec));
    
    // Navigate nested object
    let target: any = newSpec;
    for (let i = 0; i < keys.length - 1; i++) {
      if (!target[keys[i]]) {
        target[keys[i]] = {};
      } else if (typeof target[keys[i]] !== 'object') {
        target[keys[i]] = {};
      } else {
        // Ensure we're working with a copy
        target[keys[i]] = { ...target[keys[i]] };
      }
      target = target[keys[i]];
    }
    
    // Set the value
    target[keys[keys.length - 1]] = newValue;
    
    console.log(`🎨 Updated ${controlId} to:`, newValue);
    console.log('📊 New spec:', newSpec);
    
    setCurrentSpec(newSpec);
    onSpecChange?.(newSpec);
  };

  const handleReset = () => {
    setCurrentSpec(originalSpec);
    onSpecChange?.(originalSpec);
  };

  const handleExport = () => {
    // TODO: Implement PNG export
    console.log('Export functionality coming soon!');
  };

  const handleSave = () => {
    // TODO: Implement save to thread
    console.log('Save functionality coming soon!');
  };

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 p-6 rounded-lg">
        <h3 className="text-red-800 font-semibold mb-2">Chart Rendering Error</h3>
        <p className="text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Chart Title */}
      {currentSpec.title && (
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-gray-900">{currentSpec.title}</h2>
          {currentSpec.subtitle && (
            <p className="text-gray-600 mt-1">{currentSpec.subtitle}</p>
          )}
        </div>
      )}

      {/* Chart Container */}
      <div 
        ref={containerRef} 
        className="chart-container mb-6"
        style={{ minHeight: '500px' }}
      />

      {/* Metadata */}
      {metadata && (
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-semibold text-gray-700 mb-2">Chart Information</h3>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Chart Type:</span>
              <span className="ml-2 font-medium">{metadata.chart_name || currentSpec.mark}</span>
            </div>
            <div>
              <span className="text-gray-600">Theme:</span>
              <span className="ml-2 font-medium">{metadata.theme || 'default'}</span>
            </div>
            <div>
              <span className="text-gray-600">Data Points:</span>
              <span className="ml-2 font-medium">{data.length}</span>
            </div>
            <div>
              <span className="text-gray-600">Execution Time:</span>
              <span className="ml-2 font-medium">{metadata.execution_time}ms</span>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible Data Table */}
      {data && data.length > 0 && (
        <div className="mb-4">
          <button
            onClick={() => setShowData(!showData)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            <span>{showData ? '▼' : '▶'}</span>
            <span>Data Table ({data.length} rows)</span>
          </button>
          
          {showData && (
            <div className="mt-3 overflow-x-auto">
              <table className="min-w-full border border-gray-200 text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {Object.keys(data[0] || {}).map((key) => (
                      <th key={key} className="px-4 py-2 text-left font-medium text-gray-700 border-b">
                        {key}
                        {dataSchema && dataSchema[key] && (
                          <span className="ml-2 text-xs text-gray-500">({dataSchema[key]})</span>
                        )}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.slice(0, 10).map((row, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      {Object.values(row).map((value: any, colIdx) => (
                        <td key={colIdx} className="px-4 py-2 border-b">
                          {String(value)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              {data.length > 10 && (
                <p className="text-sm text-gray-500 mt-2">
                  Showing first 10 of {data.length} rows
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Collapsible Python Code */}
      {pythonCode && (
        <div>
          <button
            onClick={() => setShowCode(!showCode)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
          >
            <span>{showCode ? '▼' : '▶'}</span>
            <span>Python Code</span>
          </button>
          
          {showCode && (
            <pre className="mt-3 p-4 bg-gray-900 text-gray-100 rounded-lg overflow-x-auto text-sm">
              <code>{pythonCode}</code>
            </pre>
          )}
        </div>
      )}

      {/* Edit Drawer */}
      {editControls.length > 0 && (
        <div className="mt-6">
          <button
            onClick={() => setShowEdit(!showEdit)}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium mb-4"
          >
            <span>{showEdit ? '▼' : '▶'}</span>
            <span>Edit Chart</span>
          </button>
          
          {showEdit && (
            <EditDrawer
              controls={editControls}
              categories={editCategories}
              onControlChange={handleControlChange}
              onReset={handleReset}
              onExport={handleExport}
              onSave={handleSave}
            />
          )}
        </div>
      )}
    </div>
  );
}
