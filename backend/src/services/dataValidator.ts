import type { DataContract, ValidationResult } from '../schemas/index.js';

/**
 * Validate chart data against data contract
 */
export function validateChartData(
  chartData: any[],
  dataSchema: Record<string, string>,
  contract: DataContract
): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // 1. Check minimum row count
  if (!chartData || chartData.length === 0) {
    errors.push('No data rows generated');
    return {
      valid: false,
      errors,
      warnings,
      data_summary: {
        row_count: 0,
        column_count: 0,
      },
    };
  }

  // 2. Check required columns present in schema
  for (const [col, expectedType] of Object.entries(contract.required_columns)) {
    if (!dataSchema[col]) {
      errors.push(`Missing required column in data_schema: ${col}`);
    } else if (dataSchema[col] !== expectedType) {
      errors.push(
        `Column '${col}' type mismatch: expected ${expectedType}, got ${dataSchema[col]}`
      );
    }
  }

  // 3. Check required columns present in data
  const firstRow = chartData[0];
  const dataColumns = Object.keys(firstRow);

  for (const col of Object.keys(contract.required_columns)) {
    if (!dataColumns.includes(col)) {
      errors.push(`Missing required column in chart_data: ${col}`);
    }
  }

  // 4. Check for null values in required columns
  for (let i = 0; i < chartData.length; i++) {
    const row = chartData[i];
    for (const col of Object.keys(contract.required_columns)) {
      if (row[col] === null || row[col] === undefined || row[col] === '') {
        errors.push(`Null or empty value in required column '${col}' at row ${i + 1}`);
        break; // Only report first occurrence per row
      }
    }
  }

  // 5. Check row structure consistency
  const firstRowKeys = Object.keys(firstRow).sort();
  for (let i = 1; i < chartData.length; i++) {
    const rowKeys = Object.keys(chartData[i]).sort();
    if (JSON.stringify(firstRowKeys) !== JSON.stringify(rowKeys)) {
      errors.push(`Inconsistent row structure at row ${i + 1}`);
      break; // Only report first occurrence
    }
  }

  // 6. Type validation for specific columns
  for (const row of chartData) {
    for (const [col, type] of Object.entries(dataSchema)) {
      const value = row[col];
      if (value === null || value === undefined) continue;

      if (type === 'quantitative') {
        if (typeof value !== 'number') {
          warnings.push(`Column '${col}' should be numeric, found: ${typeof value}`);
          break;
        }
      } else if (type === 'temporal') {
        // Check if it's a valid date string
        if (typeof value !== 'string' || isNaN(Date.parse(value))) {
          warnings.push(`Column '${col}' should be a valid date string, found: ${value}`);
          break;
        }
      } else if (type === 'categorical' || type === 'ordinal' || type === 'nominal') {
        if (typeof value !== 'string') {
          warnings.push(`Column '${col}' should be a string, found: ${typeof value}`);
          break;
        }
      }
    }
  }

  // 7. Calculate data summary
  const dataSummary: ValidationResult['data_summary'] = {
    row_count: chartData.length,
    column_count: dataColumns.length,
  };

  // Calculate ranges for x and y if they exist
  if (dataColumns.includes('x')) {
    const xValues = chartData.map((row) => row.x);
    if (dataSchema['x'] === 'quantitative') {
      const numericX = xValues.filter((v) => typeof v === 'number');
      if (numericX.length > 0) {
        dataSummary.x_range = [Math.min(...numericX), Math.max(...numericX)];
      }
    } else if (dataSchema['x'] === 'temporal') {
      const dates = xValues.map((v) => new Date(v)).filter((d) => !isNaN(d.getTime()));
      if (dates.length > 0) {
        dataSummary.x_range = [
          new Date(Math.min(...dates.map((d) => d.getTime()))).toISOString(),
          new Date(Math.max(...dates.map((d) => d.getTime()))).toISOString(),
        ];
      }
    }
  }

  if (dataColumns.includes('y') && dataSchema['y'] === 'quantitative') {
    const yValues = chartData.map((row) => row.y).filter((v) => typeof v === 'number');
    if (yValues.length > 0) {
      dataSummary.y_range = [Math.min(...yValues), Math.max(...yValues)];
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    data_summary: dataSummary,
  };
}

/**
 * Generate user-friendly error message after all repair attempts fail
 */
export function generateUserFriendlyError(
  errorMessage: string,
  errorTraceback: string[],
  availableColumns: string[]
): string {
  const lowerError = errorMessage.toLowerCase();

  if (lowerError.includes('keyerror') || lowerError.includes('column')) {
    // Extract column name from error if possible
    const match = errorMessage.match(/['"]([^'"]+)['"]/);
    const columnName = match ? match[1] : 'unknown';
    return `Column '${columnName}' not found in your dataset. Available columns: ${availableColumns.join(', ')}. Please clarify which column to use.`;
  }

  if (lowerError.includes('typeerror') || lowerError.includes('type')) {
    return `Data type mismatch in your dataset. Please check that numeric columns contain only numbers and date columns contain valid dates.`;
  }

  if (lowerError.includes('filenotfounderror') || lowerError.includes('no such file')) {
    return `Could not find the uploaded file. Please try uploading again.`;
  }

  if (lowerError.includes('valueerror')) {
    return `Invalid data values encountered. Please check your data for inconsistencies or missing values.`;
  }

  if (lowerError.includes('indexerror')) {
    return `Data indexing error. Your dataset may be empty or have unexpected structure.`;
  }

  // Generic error
  return `Unable to process your data after multiple attempts. Error: ${errorMessage}. Please try rephrasing your request or check your data format.`;
}
