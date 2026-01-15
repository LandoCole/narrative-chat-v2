import { Tool, ToolDefinition, ToolResult } from './Tool.js';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';

export class AnalyzeDataTool extends Tool {
  name = 'analyze_data';
  description = 'Analyze a data file to understand its structure, statistics, and patterns. Use this when a user uploads a file or asks about their data.';
  
  definition: ToolDefinition = {
    name: 'analyze_data',
    description: this.description,
    input_schema: {
      type: 'object',
      properties: {
        file_id: {
          type: 'string',
          description: 'The ID of the uploaded file to analyze'
        }
      },
      required: ['file_id']
    }
  };
  
  async execute(input: { file_id: string }): Promise<ToolResult> {
    try {
      if (!this.validateInput(input)) {
        return {
          success: false,
          error: 'Missing required field: file_id'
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
      
      // Analyze data
      const analysis = this.analyzeData(data);
      
      return {
        success: true,
        data: analysis
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error analyzing data'
      };
    }
  }
  
  private async loadFile(fileId: string): Promise<string> {
    // Get file path from context (passed by master agent)
    const filePath = this.context?.files?.get(fileId);
    
    if (!filePath) {
      throw new Error(`File not found: ${fileId}. Make sure the file was uploaded.`);
    }
    
    console.log(`  📂 Loading file: ${filePath}`);
    
    if (!fs.existsSync(filePath)) {
      throw new Error(`File does not exist at path: ${filePath}`);
    }
    
    return fs.readFileSync(filePath, 'utf-8');
  }
  
  private analyzeData(data: any[]): any {
    const columns = Object.keys(data[0]);
    const rowCount = data.length;
    
    // Infer schema
    const schema: Record<string, string> = {};
    const statistics: Record<string, any> = {};
    
    for (const col of columns) {
      const values = data.map(row => row[col]).filter(v => v !== null && v !== '');
      const type = this.inferType(values);
      schema[col] = type;
      
      if (type === 'number') {
        const numbers = values.map(v => parseFloat(v)).filter(n => !isNaN(n));
        statistics[col] = {
          min: Math.min(...numbers),
          max: Math.max(...numbers),
          mean: numbers.reduce((a, b) => a + b, 0) / numbers.length,
          count: numbers.length
        };
      } else if (type === 'string') {
        const unique = new Set(values);
        statistics[col] = {
          unique_count: unique.size,
          sample_values: Array.from(unique).slice(0, 5)
        };
      }
    }
    
    // Detect patterns
    const patterns = this.detectPatterns(data, schema);
    
    // Suggest chart types
    const suggestions = this.suggestCharts(schema, statistics);
    
    return {
      row_count: rowCount,
      column_count: columns.length,
      columns,
      schema,
      statistics,
      patterns,
      chart_suggestions: suggestions
    };
  }
  
  private inferType(values: any[]): string {
    if (values.length === 0) return 'unknown';
    
    // Check if all values are numbers
    const numericValues = values.filter(v => !isNaN(parseFloat(v)));
    if (numericValues.length / values.length > 0.8) {
      return 'number';
    }
    
    // Check if values look like dates
    const dateValues = values.filter(v => !isNaN(Date.parse(v)));
    if (dateValues.length / values.length > 0.8) {
      return 'date';
    }
    
    return 'string';
  }
  
  private detectPatterns(data: any[], schema: Record<string, string>): string[] {
    const patterns: string[] = [];
    
    // Check for time series
    const dateColumns = Object.entries(schema)
      .filter(([_, type]) => type === 'date')
      .map(([col, _]) => col);
    
    if (dateColumns.length > 0) {
      patterns.push('time_series');
    }
    
    // Check for categorical data
    const categoricalColumns = Object.entries(schema)
      .filter(([col, type]) => {
        if (type !== 'string') return false;
        const unique = new Set(data.map(row => row[col]));
        return unique.size < data.length * 0.5; // Less than 50% unique
      })
      .map(([col, _]) => col);
    
    if (categoricalColumns.length > 0) {
      patterns.push('categorical');
    }
    
    // Check for numeric distributions
    const numericColumns = Object.entries(schema)
      .filter(([_, type]) => type === 'number')
      .map(([col, _]) => col);
    
    if (numericColumns.length >= 2) {
      patterns.push('multivariate');
    }
    
    return patterns;
  }
  
  private suggestCharts(schema: Record<string, string>, statistics: Record<string, any>): any[] {
    const suggestions = [];
    
    const numericCols = Object.entries(schema).filter(([_, type]) => type === 'number');
    const categoricalCols = Object.entries(schema).filter(([col, type]) => {
      return type === 'string' && statistics[col]?.unique_count < 20;
    });
    const dateCols = Object.entries(schema).filter(([_, type]) => type === 'date');
    
    // Time series
    if (dateCols.length > 0 && numericCols.length > 0) {
      suggestions.push({
        type: 'line',
        reason: 'Time series data detected',
        x: dateCols[0][0],
        y: numericCols[0][0]
      });
    }
    
    // Bar chart for categorical
    if (categoricalCols.length > 0 && numericCols.length > 0) {
      suggestions.push({
        type: 'bar',
        reason: 'Categorical data with numeric values',
        x: categoricalCols[0][0],
        y: numericCols[0][0]
      });
    }
    
    // Scatter for two numeric
    if (numericCols.length >= 2) {
      suggestions.push({
        type: 'scatter',
        reason: 'Multiple numeric columns for correlation analysis',
        x: numericCols[0][0],
        y: numericCols[1][0]
      });
    }
    
    return suggestions;
  }
}
