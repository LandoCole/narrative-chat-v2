import { kernelManager } from '../services/kernelManager.js';
import type { FileInspectionResult } from '../schemas/index.js';

/**
 * Inspect a CSV file to extract metadata
 * This runs a Python cell to analyze the file structure
 */
export async function inspectFile(
  fileId: string,
  filePath: string
): Promise<FileInspectionResult> {
  const inspectionCode = `
import pandas as pd
import json

# Read the CSV file
try:
    df = pd.read_csv('${filePath}')
    
    # Extract metadata
    metadata = {
        'file_id': '${fileId}',
        'file_path': '${filePath}',
        'row_count': len(df),
        'column_names': df.columns.tolist(),
        'column_types': {col: str(df[col].dtype) for col in df.columns},
        'sample_rows': df.head(5).to_dict('records'),
        'has_header': True,
        'delimiter': ','
    }
    
    # Convert to JSON
    print(json.dumps(metadata))
    
except Exception as e:
    error_metadata = {
        'file_id': '${fileId}',
        'file_path': '${filePath}',
        'error': str(e)
    }
    print(json.dumps(error_metadata))
`;

  try {
    const result = await kernelManager.execute(inspectionCode);

    if (!result.success || !result.output) {
      throw new Error('File inspection failed: No output from Python execution');
    }

    // Parse the JSON output
    const metadata = JSON.parse(result.output);

    if (metadata.error) {
      throw new Error(`File inspection error: ${metadata.error}`);
    }

    // Validate required fields
    if (!metadata.column_names || !Array.isArray(metadata.column_names)) {
      throw new Error('Invalid file: Could not extract column names');
    }

    if (metadata.row_count === 0) {
      throw new Error('Invalid file: No data rows found');
    }

    return metadata as FileInspectionResult;
  } catch (error) {
    console.error('File inspection failed:', error);
    throw new Error(
      `Failed to inspect file: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Validate CSV file before inspection
 */
export function validateCsvFile(filePath: string, fileSize: number): void {
  const maxSize = parseInt(process.env.MAX_FILE_SIZE_MB || '10', 10) * 1024 * 1024;

  if (fileSize > maxSize) {
    throw new Error(`File too large: ${(fileSize / 1024 / 1024).toFixed(2)}MB (max: ${maxSize / 1024 / 1024}MB)`);
  }

  if (!filePath.endsWith('.csv')) {
    throw new Error('Invalid file type: Only CSV files are supported');
  }
}

/**
 * Get column type mapping for data contract validation
 */
export function inferContractType(pandasType: string): string {
  if (pandasType.includes('int') || pandasType.includes('float')) {
    return 'quantitative';
  }
  if (pandasType.includes('datetime')) {
    return 'temporal';
  }
  if (pandasType.includes('object') || pandasType.includes('string')) {
    return 'categorical';
  }
  return 'categorical'; // Default
}
