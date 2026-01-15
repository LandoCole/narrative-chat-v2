import { Tool, ToolDefinition, ToolResult } from './Tool.js';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as db from '../database/db.js';

interface ChartInput {
  file_id: string;
  chart_type: 'bar' | 'line' | 'scatter' | 'area' | 'pie';
  x_column: string;
  y_column: string;
  title?: string;
  description?: string;
  color_column?: string;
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
        }
      },
      required: ['file_id', 'chart_type', 'x_column', 'y_column']
    }
  };
  
  async execute(input: ChartInput): Promise<ToolResult> {
    try {
      if (!this.validateInput(input)) {
        return {
          success: false,
          error: 'Missing required fields: file_id, chart_type, x_column, y_column'
        };
      }
      
      // Load file from storage
      const fileData = await this.loadFile(input.file_id);
      
      // Parse CSV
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
      const chartData = data.map((row: any) => ({
        x: row[input.x_column],
        y: this.parseNumber(row[input.y_column]),
        color: input.color_column ? row[input.color_column] : null,
        ...row // Include all original columns
      }));
      
      // Generate chart specification
      const chartSpec = {
        type: input.chart_type,
        data: chartData,
        x: {
          column: input.x_column,
          label: input.x_column
        },
        y: {
          column: input.y_column,
          label: input.y_column
        },
        color: input.color_column ? {
          column: input.color_column
        } : undefined,
        title: input.title || `${input.y_column} by ${input.x_column}`,
        description: input.description || ''
      };
      
      // Get thread ID from file
      const fileRecord = db.getFile(input.file_id);
      if (!fileRecord) {
        return {
          success: false,
          error: 'File not found in database'
        };
      }
      
      // Save artifact to database
      const artifact = db.saveArtifact(
        fileRecord.thread_id,
        'chart',
        chartSpec.title,
        chartSpec
      );
      
      return {
        success: true,
        data: {
          artifact_id: artifact.id,
          chart_type: input.chart_type,
          title: chartSpec.title,
          data_points: chartData.length,
          message: `Created ${input.chart_type} chart: "${chartSpec.title}" with ${chartData.length} data points`
        }
      };
      
    } catch (error) {
      console.error('Error generating chart:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to generate chart'
      };
    }
  }
  
  private async loadFile(fileId: string): Promise<string> {
    // Get file path from context (passed by master agent)
    const filePath = this.context?.files?.get(fileId);
    
    if (!filePath) {
      throw new Error(`File ${fileId} not found in context`);
    }
    
    return fs.readFileSync(filePath, 'utf-8');
  }
  
  private parseNumber(value: any): number {
    if (typeof value === 'number') return value;
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  }
}
