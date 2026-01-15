/**
 * Generate Chart Tool
 * Creates chart visualizations from data files
 */

import { Tool, ToolDefinition, ToolResult, ToolDependencies, Artifact } from '../../core/Tool.js';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';

interface ChartInput {
  file_id: string;
  chart_type: 'bar' | 'line' | 'scatter' | 'area' | 'pie';
  x_column: string;
  y_column: string;
  title?: string;
  description?: string;
  color_column?: string;
  aggregation?: 'sum' | 'mean' | 'count' | 'min' | 'max';
}

export class GenerateChartTool extends Tool {
  name = 'generate_chart';
  description = 'Generate a chart visualization from data. Supports bar charts, line charts, scatter plots, area charts, and pie charts. Use this when a user asks to visualize their data.';

  definition: ToolDefinition = {
    name: 'generate_chart',
    description: this.description,
    input_schema: {
      type: 'object',
      properties: {
        file_id: {
          type: 'string',
          description: 'The ID of the uploaded data file to visualize'
        },
        chart_type: {
          type: 'string',
          enum: ['bar', 'line', 'scatter', 'area', 'pie'],
          description: 'Type of chart to create'
        },
        x_column: {
          type: 'string',
          description: 'Column name for X axis (or categories for pie chart)'
        },
        y_column: {
          type: 'string',
          description: 'Column name for Y axis (or values for pie chart)'
        },
        title: {
          type: 'string',
          description: 'Chart title (optional)'
        },
        description: {
          type: 'string',
          description: 'Chart description (optional)'
        },
        color_column: {
          type: 'string',
          description: 'Column to use for color encoding (optional)'
        },
        aggregation: {
          type: 'string',
          enum: ['sum', 'mean', 'count', 'min', 'max'],
          description: 'Aggregation function for grouped data (optional)'
        }
      },
      required: ['file_id', 'chart_type', 'x_column', 'y_column']
    }
  };

  constructor(deps: ToolDependencies = {}) {
    super(deps);
  }

  async execute(input: ChartInput): Promise<ToolResult> {
    try {
      const filePath = this.getFilePath(input.file_id);

      if (!filePath) {
        return {
          success: false,
          error: `File ${input.file_id} not found in context`
        };
      }

      if (!fs.existsSync(filePath)) {
        return {
          success: false,
          error: `File does not exist at path: ${filePath}`
        };
      }

      // Load and parse CSV
      const fileData = fs.readFileSync(filePath, 'utf-8');
      const data = parse(fileData, {
        columns: true,
        skip_empty_lines: true,
        trim: true
      });

      if (data.length === 0) {
        return {
          success: false,
          error: 'File is empty or could not be parsed'
        };
      }

      // Validate columns exist
      const firstRow = data[0] as Record<string, any>;
      const columns = Object.keys(firstRow);
      
      if (!columns.includes(input.x_column)) {
        return {
          success: false,
          error: `Column "${input.x_column}" not found in data. Available columns: ${columns.join(', ')}`
        };
      }
      if (!columns.includes(input.y_column)) {
        return {
          success: false,
          error: `Column "${input.y_column}" not found in data. Available columns: ${columns.join(', ')}`
        };
      }

      // Extract and prepare data
      let chartData = data.map((row: any) => ({
        x: row[input.x_column],
        y: this.parseNumber(row[input.y_column]),
        color: input.color_column ? row[input.color_column] : null,
        ...row
      }));

      // Apply aggregation if specified
      if (input.aggregation) {
        chartData = this.aggregateData(chartData, input.aggregation);
      }

      // Map chart type to Observable Plot mark
      const markType = this.getMarkType(input.chart_type);

      // Generate chart specification (Observable Plot format)
      const chartSpec = {
        mark: markType,
        type: input.chart_type,
        data: chartData,
        x: input.x_column,
        y: input.y_column,
        stroke: input.chart_type === 'line' ? (input.color_column || input.y_column) : undefined,
        fill: input.chart_type !== 'line' ? (input.color_column || input.y_column) : undefined,
        title: input.title || `${input.y_column} by ${input.x_column}`,
        subtitle: input.description || '',
        tip: true,
        xAxis: {
          label: input.x_column,
          grid: false
        },
        yAxis: {
          label: input.y_column,
          grid: true
        },
        color: input.color_column ? {
          legend: true,
          label: input.color_column
        } : undefined,
        marginLeft: 60,
        marginRight: 20,
        marginTop: 40,
        marginBottom: 50
      };

      // Create artifact
      const artifact: Artifact = {
        id: this.generateArtifactId(),
        type: 'chart',
        title: chartSpec.title,
        content: chartSpec,
        metadata: {
          chart_type: input.chart_type,
          x_column: input.x_column,
          y_column: input.y_column,
          data_points: chartData.length,
          file_id: input.file_id
        }
      };

      // Save artifact if artifact manager is available
      if (this.deps.artifactManager && this.context?.thread_id) {
        await this.deps.artifactManager.save(
          artifact,
          this.context.thread_id,
          this.context.slide_id
        );
      }

      return {
        success: true,
        data: {
          artifact_id: artifact.id,
          chart_type: input.chart_type,
          title: chartSpec.title,
          data_points: chartData.length,
          message: `Created ${input.chart_type} chart: "${chartSpec.title}" with ${chartData.length} data points`
        },
        artifacts: [artifact]
      };

    } catch (error) {
      this.logger.error('Error generating chart:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate chart'
      };
    }
  }

  private getMarkType(chartType: string): string {
    const markMap: Record<string, string> = {
      'bar': 'barY',
      'line': 'line',
      'scatter': 'dot',
      'area': 'areaY',
      'pie': 'arc' // Note: pie charts need special handling
    };
    return markMap[chartType] || 'barY';
  }

  private parseNumber(value: any): number {
    if (typeof value === 'number') return value;
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  }

  private aggregateData(
    data: any[],
    aggregation: 'sum' | 'mean' | 'count' | 'min' | 'max'
  ): any[] {
    // Group by x value
    const groups = new Map<string, number[]>();
    
    for (const row of data) {
      const key = String(row.x);
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(row.y);
    }

    // Apply aggregation
    const result: any[] = [];
    for (const [x, values] of groups) {
      let y: number;
      switch (aggregation) {
        case 'sum':
          y = values.reduce((a, b) => a + b, 0);
          break;
        case 'mean':
          y = values.reduce((a, b) => a + b, 0) / values.length;
          break;
        case 'count':
          y = values.length;
          break;
        case 'min':
          y = Math.min(...values);
          break;
        case 'max':
          y = Math.max(...values);
          break;
        default:
          y = values.reduce((a, b) => a + b, 0);
      }
      result.push({ x, y });
    }

    return result;
  }
}

export default GenerateChartTool;
