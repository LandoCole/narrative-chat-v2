/**
 * Analyze Data Tool
 * Analyzes CSV files to understand structure, statistics, and patterns
 */

import { Tool, ToolDefinition, ToolResult, ToolDependencies } from '../../core/Tool.js';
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
        },
        include_sample: {
          type: 'boolean',
          description: 'Whether to include sample rows in the analysis (default: true)'
        },
        max_unique_values: {
          type: 'number',
          description: 'Maximum unique values to show for categorical columns (default: 10)'
        }
      },
      required: ['file_id']
    }
  };

  constructor(deps: ToolDependencies = {}) {
    super(deps);
  }

  async execute(input: { 
    file_id: string; 
    include_sample?: boolean;
    max_unique_values?: number;
  }): Promise<ToolResult> {
    try {
      const filePath = this.getFilePath(input.file_id);
      
      if (!filePath) {
        return {
          success: false,
          error: `File not found: ${input.file_id}. Make sure the file was uploaded.`
        };
      }

      if (!fs.existsSync(filePath)) {
        return {
          success: false,
          error: `File does not exist at path: ${filePath}`
        };
      }

      this.logger.log(`  📂 Loading file: ${filePath}`);
      const fileData = fs.readFileSync(filePath, 'utf-8');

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
      const analysis = this.analyzeData(
        data, 
        input.include_sample !== false,
        input.max_unique_values || 10
      );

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

  private analyzeData(
    data: any[], 
    includeSample: boolean,
    maxUniqueValues: number
  ): any {
    const columns = Object.keys(data[0]);
    const rowCount = data.length;

    // Infer schema and compute statistics
    const schema: Record<string, string> = {};
    const statistics: Record<string, any> = {};

    for (const col of columns) {
      const values = data.map(row => row[col]).filter(v => v !== null && v !== '');
      const type = this.inferType(values);
      schema[col] = type;

      if (type === 'number') {
        const numbers = values.map(v => parseFloat(v)).filter(n => !isNaN(n));
        if (numbers.length > 0) {
          const sorted = [...numbers].sort((a, b) => a - b);
          const sum = numbers.reduce((a, b) => a + b, 0);
          const mean = sum / numbers.length;
          const variance = numbers.reduce((acc, n) => acc + Math.pow(n - mean, 2), 0) / numbers.length;
          
          statistics[col] = {
            type: 'numeric',
            min: Math.min(...numbers),
            max: Math.max(...numbers),
            mean: Math.round(mean * 100) / 100,
            median: sorted[Math.floor(sorted.length / 2)],
            std_dev: Math.round(Math.sqrt(variance) * 100) / 100,
            count: numbers.length,
            null_count: data.length - numbers.length
          };
        }
      } else if (type === 'date') {
        const dates = values.map(v => new Date(v)).filter(d => !isNaN(d.getTime()));
        if (dates.length > 0) {
          const sorted = [...dates].sort((a, b) => a.getTime() - b.getTime());
          statistics[col] = {
            type: 'temporal',
            min: sorted[0].toISOString(),
            max: sorted[sorted.length - 1].toISOString(),
            count: dates.length,
            null_count: data.length - dates.length
          };
        }
      } else {
        const unique = new Set(values);
        statistics[col] = {
          type: 'categorical',
          unique_count: unique.size,
          sample_values: Array.from(unique).slice(0, maxUniqueValues),
          null_count: data.length - values.length
        };
      }
    }

    // Detect patterns
    const patterns = this.detectPatterns(data, schema);

    // Suggest chart types
    const suggestions = this.suggestCharts(schema, statistics);

    // Build result
    const result: any = {
      row_count: rowCount,
      column_count: columns.length,
      columns,
      schema,
      statistics,
      patterns,
      chart_suggestions: suggestions
    };

    // Include sample data if requested
    if (includeSample) {
      result.sample_data = data.slice(0, 5);
    }

    return result;
  }

  private inferType(values: any[]): string {
    if (values.length === 0) return 'unknown';

    const sample = values.slice(0, 100);
    
    // Check for numbers
    const numericCount = sample.filter(v => !isNaN(parseFloat(v)) && isFinite(v)).length;
    if (numericCount / sample.length > 0.8) return 'number';

    // Check for dates
    const datePatterns = [
      /^\d{4}-\d{2}-\d{2}/, // ISO date
      /^\d{2}\/\d{2}\/\d{4}/, // US date
      /^\d{2}-\d{2}-\d{4}/, // EU date
    ];
    const dateCount = sample.filter(v => 
      datePatterns.some(p => p.test(String(v))) || 
      (!isNaN(Date.parse(String(v))) && String(v).length > 6)
    ).length;
    if (dateCount / sample.length > 0.8) return 'date';

    // Check for booleans
    const boolValues = new Set(['true', 'false', 'yes', 'no', '1', '0']);
    const boolCount = sample.filter(v => boolValues.has(String(v).toLowerCase())).length;
    if (boolCount / sample.length > 0.9) return 'boolean';

    return 'string';
  }

  private detectPatterns(data: any[], schema: Record<string, string>): string[] {
    const patterns: string[] = [];
    const columns = Object.keys(schema);

    // Check for time series
    const dateColumns = columns.filter(c => schema[c] === 'date');
    const numericColumns = columns.filter(c => schema[c] === 'number');
    
    if (dateColumns.length > 0 && numericColumns.length > 0) {
      patterns.push(`Time series data detected: ${dateColumns[0]} can be used as time axis`);
    }

    // Check for categorical + numeric (good for bar charts)
    const stringColumns = columns.filter(c => schema[c] === 'string');
    if (stringColumns.length > 0 && numericColumns.length > 0) {
      patterns.push(`Categorical comparison possible: ${stringColumns[0]} vs ${numericColumns[0]}`);
    }

    // Check for multiple numeric columns (good for scatter/correlation)
    if (numericColumns.length >= 2) {
      patterns.push(`Correlation analysis possible between: ${numericColumns.slice(0, 3).join(', ')}`);
    }

    // Check for hierarchical data
    if (stringColumns.length >= 2) {
      patterns.push(`Hierarchical grouping possible: ${stringColumns.slice(0, 2).join(' → ')}`);
    }

    return patterns;
  }

  private suggestCharts(
    schema: Record<string, string>,
    statistics: Record<string, any>
  ): Array<{ type: string; x: string; y: string; reason: string }> {
    const suggestions: Array<{ type: string; x: string; y: string; reason: string }> = [];
    const columns = Object.keys(schema);

    const dateColumns = columns.filter(c => schema[c] === 'date');
    const numericColumns = columns.filter(c => schema[c] === 'number');
    const stringColumns = columns.filter(c => schema[c] === 'string');

    // Line chart for time series
    if (dateColumns.length > 0 && numericColumns.length > 0) {
      suggestions.push({
        type: 'line',
        x: dateColumns[0],
        y: numericColumns[0],
        reason: 'Show trends over time'
      });
    }

    // Bar chart for categorical comparison
    if (stringColumns.length > 0 && numericColumns.length > 0) {
      const catCol = stringColumns[0];
      const catStats = statistics[catCol];
      if (catStats && catStats.unique_count <= 20) {
        suggestions.push({
          type: 'bar',
          x: catCol,
          y: numericColumns[0],
          reason: `Compare ${numericColumns[0]} across ${catStats.unique_count} categories`
        });
      }
    }

    // Scatter plot for correlation
    if (numericColumns.length >= 2) {
      suggestions.push({
        type: 'scatter',
        x: numericColumns[0],
        y: numericColumns[1],
        reason: 'Explore correlation between numeric variables'
      });
    }

    // Pie chart for composition
    if (stringColumns.length > 0 && numericColumns.length > 0) {
      const catCol = stringColumns[0];
      const catStats = statistics[catCol];
      if (catStats && catStats.unique_count <= 8) {
        suggestions.push({
          type: 'pie',
          x: catCol,
          y: numericColumns[0],
          reason: `Show composition of ${numericColumns[0]} by ${catCol}`
        });
      }
    }

    return suggestions;
  }
}

export default AnalyzeDataTool;
