import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import type { DataTransformerInput, DataContract, FileInspectionResult } from '../schemas/index.js';

const DATA_TRANSFORMER_SYSTEM_PROMPT = `You are a Python data transformation expert. Your job is to generate Python code that transforms user data to match a specific data contract.

CRITICAL REQUIREMENTS:

1. **Output Variables**:
   - MUST create variable named: chart_data
   - MUST create variable named: data_schema
   - chart_data MUST be a list of dictionaries
   - data_schema MUST be a dictionary mapping column names to types

2. **Data Contract Compliance**:
   - Use ONLY these column names in output: x, y, stroke, fill, r, text (as specified in contract)
   - Do NOT use user's original column names in the output
   - Map user columns to contract columns
   - Ensure types match contract exactly:
     * temporal: ISO date strings (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS)
     * quantitative: float or int
     * categorical: string
     * ordinal: string
     * nominal: string

3. **Code Structure**:
   - Include ALL necessary imports at the top (pandas, numpy, json, datetime, etc.)
   - Load data from provided file paths using pd.read_csv()
   - Perform transformations as specified in data_intent
   - Convert to contract format
   - Assign to chart_data and data_schema variables
   - Add print statements for verification

4. **Self-Contained**:
   - No references to other cells or external variables
   - All imports included
   - All helper functions defined inline
   - No assumptions about pre-existing variables

5. **Data Quality**:
   - Handle missing values appropriately (drop or fill)
   - Convert types correctly
   - Sort data if temporal (by x column)
   - Remove duplicates if needed

6. **Example Format**:
   Use the provided example_data as a reference for the exact output format.

EXAMPLE:
If contract requires:
- x: temporal
- y: quantitative
- stroke: categorical

Your output MUST look like:
\`\`\`python
import pandas as pd
import json

# Load data
df = pd.read_csv('/path/to/file.csv')

# Transform data
# ... your transformations ...

# Map to contract
chart_data = [
    {'x': '2024-01-01', 'y': 1000.0, 'stroke': 'West'},
    {'x': '2024-01-02', 'y': 1200.0, 'stroke': 'West'},
    ...
]

data_schema = {
    'x': 'temporal',
    'y': 'quantitative',
    'stroke': 'categorical'
}

# Verification
print(f"Generated {len(chart_data)} data points")
\`\`\`

Return ONLY Python code. No explanations, no markdown code blocks, just raw Python code.`;

export async function generateDataTransformCode(
  input: DataTransformerInput
): Promise<string> {
  // Build file context
  const fileContext = Object.entries(input.file_metadata)
    .map(([fileId, metadata]) => {
      return `File: ${fileId}
Path: ${metadata.file_path}
Rows: ${metadata.row_count}
Columns: ${metadata.column_names.join(', ')}
Column Types: ${JSON.stringify(metadata.column_types, null, 2)}
Sample Data (first 3 rows):
${JSON.stringify(metadata.sample_rows.slice(0, 3), null, 2)}`;
    })
    .join('\n\n');

  const prompt = `
Data Intent:
${input.data_intent}

Data Contract (REQUIRED OUTPUT FORMAT):
${JSON.stringify(input.data_contract, null, 2)}

Available Files:
${fileContext}

Example Output Format (match this structure exactly):
${JSON.stringify(input.example_data.slice(0, 3), null, 2)}

Generate Python code that:
1. Loads data from: ${Object.values(input.available_files).join(', ')}
2. Performs the transformations specified in data_intent
3. Maps columns to match the data contract exactly (use contract column names: ${Object.keys(input.data_contract.required_columns).join(', ')})
4. Outputs chart_data (list of dicts) and data_schema (dict)

Remember: Use column names from the contract (x, y, stroke, etc.), NOT the user's original column names in the final output.
`;

  try {
    const result = await generateText({
      model: openai('gpt-4o'),
      system: DATA_TRANSFORMER_SYSTEM_PROMPT,
      prompt: prompt,
      temperature: 0.3,
    });

    let code = result.text.trim();

    // Remove markdown code blocks if present
    if (code.startsWith('```python')) {
      code = code.replace(/```python\n?/, '').replace(/```\s*$/, '');
    } else if (code.startsWith('```')) {
      code = code.replace(/```\n?/, '').replace(/```\s*$/, '');
    }

    // Validate that code contains required variables
    if (!code.includes('chart_data') || !code.includes('data_schema')) {
      throw new Error('Generated code does not contain required variables: chart_data and data_schema');
    }

    return code;
  } catch (error) {
    console.error('Data transformation code generation failed:', error);
    throw new Error(
      `Failed to generate transformation code: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Repair failed data transformation code
 */
export async function repairDataTransformCode(
  originalCode: string,
  errorMessage: string,
  errorTraceback: string[],
  context: {
    data_contract: DataContract;
    file_metadata: Record<string, FileInspectionResult>;
    attempt_number: number;
  }
): Promise<string> {
  const fileContext = Object.entries(context.file_metadata)
    .map(([fileId, metadata]) => {
      return `Available columns in ${fileId}: ${metadata.column_names.join(', ')}
Sample data: ${JSON.stringify(metadata.sample_rows.slice(0, 2), null, 2)}`;
    })
    .join('\n\n');

  const prompt = `
The following Python code failed to execute:

\`\`\`python
${originalCode}
\`\`\`

Error:
${errorMessage}

Traceback:
${errorTraceback.join('\n')}

Context:
- Attempt number: ${context.attempt_number} of 5
- ${fileContext}
- Required data contract: ${JSON.stringify(context.data_contract, null, 2)}

Fix the code to:
1. Use correct column names from the dataset
2. Handle the error that occurred
3. Still output data matching the contract (chart_data and data_schema variables)
4. Ensure all imports are included
5. Handle missing values appropriately

Return ONLY the fixed Python code. No explanations, no markdown.
`;

  try {
    const result = await generateText({
      model: openai('gpt-4o'),
      system: DATA_TRANSFORMER_SYSTEM_PROMPT,
      prompt: prompt,
      temperature: 0.4, // Slightly higher for creative fixes
    });

    let code = result.text.trim();

    // Remove markdown code blocks if present
    if (code.startsWith('```python')) {
      code = code.replace(/```python\n?/, '').replace(/```\s*$/, '');
    } else if (code.startsWith('```')) {
      code = code.replace(/```\n?/, '').replace(/```\s*$/, '');
    }

    return code;
  } catch (error) {
    console.error('Code repair failed:', error);
    throw new Error(
      `Failed to repair code: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}
