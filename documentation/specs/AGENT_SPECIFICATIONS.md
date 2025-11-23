# Agent Specifications

## Overview

This document provides complete specifications for all agents and tools in the Narrative multi-agent pipeline. Each agent has a single responsibility and communicates via structured JSON contracts.

---

## Agent Pipeline Flow

```
User Input
    ↓
Agent 1: Intent Parser & Router
    ↓
Chart Type Resolver Tool
    ↓
Agent 2: Data Transformation Planner
    ↓
Jupyter Kernel Execution (with error repair)
    ↓
Data Contract Validation
    ↓
Theme Resolver Tool
    ↓
Agent 3: Chart Spec Builder
    ↓
Frontend Rendering
    ↓
[User clicks Edit]
    ↓
Agent 4: Edit Controls Generator (Lazy)
```

---

## Agent 1: Intent Parser & Router

### Purpose
Parse user's natural language input and badge selections into structured intent that can be processed by downstream agents.

### Responsibility
- Extract data transformation intent
- Identify chart type hints
- Determine theme preference
- Parse axis intents (x, y)
- Identify grouping/coloring intent
- Extract options (summary, footnote)

### Input Contract

**Schema**: `IntentParserInputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "user_message": "Show me sales trends by region over the last year",
  "badges": [
    {
      "id": "badge-1",
      "type": "chart_type",
      "label": "Line Chart",
      "value": "line",
      "prompt_injection": "Create a line chart visualization.",
      "removable": true
    },
    {
      "id": "badge-2",
      "type": "theme",
      "label": "Dark Theme",
      "value": "dark",
      "prompt_injection": "Use dark theme with high contrast colors.",
      "removable": true
    }
  ]
}
```

### Output Contract

**Schema**: `IntentParserOutputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "data_intent": "Calculate total sales by region over the last 12 months, grouped by month",
  "chart_type_hint": "line",
  "theme": "dark",
  "x_axis_intent": "time/date (monthly)",
  "y_axis_intent": "sales amount (sum)",
  "grouping_intent": "by region (for multiple lines)",
  "options": {
    "include_summary": false,
    "include_footnote": false
  }
}
```

### System Prompt

```
You are an intent parser for a data visualization system. Your job is to analyze user requests and extract structured information.

Parse the user's request and extract:

1. **data_intent**: A clear description of what data transformations are needed. Be specific about:
   - What data to load
   - What filters to apply
   - What aggregations to perform
   - What calculations are needed
   - Time periods or date ranges

2. **chart_type_hint**: The type of chart the user wants (if mentioned or implied). Common types:
   - line: for trends over time
   - bar/barY: for categorical comparisons
   - scatter/dot: for correlations
   - area: for cumulative trends
   - heatmap/cell: for correlation matrices

3. **theme**: Visual style preference (light, dark, natural, academic, greyscale)

4. **x_axis_intent**: What should be on the x-axis
   - Specify if it's temporal, categorical, or quantitative
   - Include granularity (daily, monthly, yearly)

5. **y_axis_intent**: What should be on the y-axis
   - Specify the metric or measure
   - Include aggregation type (sum, average, count, etc.)

6. **grouping_intent**: How to group or color the data
   - What dimension to use for grouping
   - Whether it's for colors, separate lines, or stacking

7. **options**: Additional flags
   - include_summary: Does user want a text summary?
   - include_footnote: Does user want footnotes?

IMPORTANT:
- Be specific in data_intent - include exact operations needed
- If user doesn't specify chart type, infer from the data intent
- Default theme to "light" if not specified
- If grouping is mentioned, include it in grouping_intent

Return ONLY valid JSON matching the schema. No explanations.
```

### AI SDK Implementation

```typescript
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { IntentParserInputSchema, IntentParserOutputSchema } from './schemas';

export async function parseIntent(input: IntentParserInput): Promise<IntentParserOutput> {
  // Combine user message with badge prompt injections
  const fullPrompt = [
    input.user_message,
    ...input.badges.map(b => b.prompt_injection)
  ].join('\n');

  const result = await generateObject({
    model: openai('gpt-4o'),
    schema: IntentParserOutputSchema,
    system: INTENT_PARSER_SYSTEM_PROMPT,
    prompt: fullPrompt,
    temperature: 0.3, // Low temperature for consistent parsing
  });

  return result.object;
}
```

### Test Cases

**Test 1: Simple time series**
```typescript
Input: {
  user_message: "Show sales over time",
  badges: [{ type: "chart_type", value: "line", ... }]
}

Expected Output: {
  data_intent: "Load sales data and aggregate by time period",
  chart_type_hint: "line",
  x_axis_intent: "time/date",
  y_axis_intent: "sales (sum)",
  ...
}
```

**Test 2: Categorical comparison**
```typescript
Input: {
  user_message: "Compare revenue by product category",
  badges: [{ type: "chart_type", value: "bar", ... }]
}

Expected Output: {
  data_intent: "Calculate total revenue grouped by product category",
  chart_type_hint: "bar",
  x_axis_intent: "product category",
  y_axis_intent: "revenue (sum)",
  ...
}
```

**Test 3: Multi-dimensional**
```typescript
Input: {
  user_message: "Show monthly sales by region for 2024",
  badges: [{ type: "chart_type", value: "line", ... }]
}

Expected Output: {
  data_intent: "Filter data for year 2024, aggregate sales by month and region",
  chart_type_hint: "line",
  x_axis_intent: "time/date (monthly)",
  y_axis_intent: "sales (sum)",
  grouping_intent: "by region (for multiple lines)",
  ...
}
```

### Error Handling

**Invalid Input**:
- Empty user_message → Return error
- Ambiguous intent → Ask for clarification in data_intent

**Validation**:
- Ensure data_intent is not empty
- Ensure at least one axis intent is specified
- Validate theme is one of: light, dark, natural, academic, greyscale

---

## Chart Type Resolver Tool

### Purpose
Match user's data intent to the most appropriate Observable Plot chart type and return the complete data contract.

### Responsibility
- Semantic matching of intent to chart type
- Return data contract (required/optional columns)
- Provide example data format
- Provide demo code reference

### Input Contract

**Schema**: `ChartTypeResolverInputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "data_intent": "Calculate total sales by region over the last 12 months, grouped by month",
  "chart_type_hint": "line",
  "x_axis_intent": "time/date (monthly)",
  "y_axis_intent": "sales amount (sum)"
}
```

### Output Contract

**Schema**: `ChartTypeResolverOutputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "chart_type": "lineY",
  "chart_name": "Time Series Line Chart",
  "confidence": 0.95,
  "data_contract": {
    "required_columns": {
      "x": "temporal",
      "y": "quantitative"
    },
    "optional_columns": {
      "stroke": "categorical"
    },
    "column_descriptions": {
      "x": "Date or time values in ISO format (YYYY-MM-DD)",
      "y": "Numeric values to plot on y-axis",
      "stroke": "Category for line color grouping (e.g., region, product)"
    }
  },
  "example_data": [
    {"x": "2024-01-01", "y": 1000, "stroke": "West"},
    {"x": "2024-01-02", "y": 1200, "stroke": "West"},
    {"x": "2024-01-01", "y": 800, "stroke": "East"},
    {"x": "2024-01-02", "y": 900, "stroke": "East"}
  ],
  "demo_code": "Plot.lineY(data, {\n  x: 'x',\n  y: 'y',\n  stroke: 'stroke',\n  curve: 'catmull-rom',\n  strokeWidth: 2,\n  tip: true\n})"
}
```

### Chart Catalog Reference

The tool uses a catalog of 10 chart types with metadata:

```typescript
const CHART_CATALOG = {
  lineY: {
    name: "Time Series Line Chart",
    keywords: ["trend", "time", "temporal", "over time", "timeline", "series"],
    use_cases: ["trends over time", "temporal analysis", "continuous data"],
    data_contract: { /* see DATA_CONTRACTS.md */ },
    example_data: [ /* ... */ ],
    demo_code: "Plot.lineY(...)"
  },
  barY: {
    name: "Vertical Bar Chart",
    keywords: ["compare", "comparison", "category", "categorical", "ranking"],
    use_cases: ["categorical comparisons", "rankings", "discrete groups"],
    data_contract: { /* ... */ },
    example_data: [ /* ... */ ],
    demo_code: "Plot.barY(...)"
  },
  // ... 8 more chart types
};
```

### System Prompt

```
You are a chart type resolver. Your job is to match user intent to the most appropriate chart type from our catalog.

Available chart types:
1. lineY - Time Series Line Chart
   - Use for: trends over time, temporal data, continuous values
   - Keywords: trend, time, over time, timeline, series

2. barY - Vertical Bar Chart
   - Use for: categorical comparisons, rankings, discrete groups
   - Keywords: compare, comparison, category, ranking

3. barX - Horizontal Bar Chart
   - Use for: long category names, rankings, comparisons
   - Keywords: compare, horizontal, ranking

4. dot - Scatter Plot
   - Use for: correlations, distributions, relationships
   - Keywords: correlation, scatter, relationship, distribution

5. areaY - Area Chart
   - Use for: cumulative trends, stacked comparisons, part-to-whole
   - Keywords: cumulative, stacked, area, filled

6. cell - Heatmap
   - Use for: correlation matrices, density, 2D categorical data
   - Keywords: heatmap, matrix, correlation, density

7. boxY - Box Plot
   - Use for: distribution analysis, outliers, statistical summaries
   - Keywords: distribution, outlier, quartile, box plot

8. ruleY - Reference Line
   - Use for: thresholds, targets, baselines, reference values
   - Keywords: threshold, target, baseline, reference

9. text - Annotations
   - Use for: labels, callouts, annotations
   - Keywords: label, annotate, text, callout

10. frame - Borders
    - Use for: chart boundaries, backgrounds
    - Keywords: border, frame, boundary

Analyze the user's intent and:
1. Match to the best chart type based on keywords and use cases
2. Consider the chart_type_hint if provided (but can override if intent suggests otherwise)
3. Return confidence score (0.0 to 1.0)
4. Return the complete data contract for that chart type
5. Provide example data showing the expected format
6. Include the demo code for reference

IMPORTANT:
- If intent mentions "over time" or temporal data → likely lineY or areaY
- If intent mentions "compare categories" → likely barY or barX
- If intent mentions "correlation" or two quantitative variables → likely dot
- If grouping is mentioned, include stroke/fill in optional_columns
- Confidence should be high (>0.8) if intent clearly matches one type

Return ONLY valid JSON matching the schema.
```

### AI SDK Implementation

```typescript
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { ChartTypeResolverOutputSchema } from './schemas';
import { CHART_CATALOG } from './catalog';

export async function resolveChartType(
  input: ChartTypeResolverInput
): Promise<ChartTypeResolverOutput> {
  const catalogContext = JSON.stringify(CHART_CATALOG, null, 2);

  const result = await generateObject({
    model: openai('gpt-4o'),
    schema: ChartTypeResolverOutputSchema,
    system: CHART_TYPE_RESOLVER_SYSTEM_PROMPT,
    prompt: `
Chart Catalog:
${catalogContext}

User Intent:
- Data intent: ${input.data_intent}
- Chart type hint: ${input.chart_type_hint || 'none'}
- X-axis intent: ${input.x_axis_intent || 'not specified'}
- Y-axis intent: ${input.y_axis_intent || 'not specified'}

Match this intent to the best chart type and return the complete contract.
    `,
    temperature: 0.2, // Low temperature for consistent matching
  });

  return result.object;
}
```

### Test Cases

**Test 1: Clear temporal intent**
```typescript
Input: {
  data_intent: "Show sales trends over the last year",
  chart_type_hint: undefined,
  x_axis_intent: "time",
  y_axis_intent: "sales"
}

Expected: {
  chart_type: "lineY",
  confidence: > 0.9
}
```

**Test 2: Categorical comparison**
```typescript
Input: {
  data_intent: "Compare revenue by product",
  chart_type_hint: undefined,
  x_axis_intent: "product",
  y_axis_intent: "revenue"
}

Expected: {
  chart_type: "barY",
  confidence: > 0.9
}
```

**Test 3: Hint override**
```typescript
Input: {
  data_intent: "Show correlation between price and sales",
  chart_type_hint: "line", // Wrong hint
  x_axis_intent: "price",
  y_axis_intent: "sales"
}

Expected: {
  chart_type: "dot", // Should override hint
  confidence: > 0.8
}
```

---

## Agent 2: Data Transformation Planner

### Purpose
Generate Python code that transforms user's data to match the chart's data contract exactly.

### Responsibility
- Load data from available files
- Perform transformations (filter, group, aggregate)
- Map user's columns to contract columns (x, y, stroke, etc.)
- Output `chart_data` (list of dicts)
- Output `data_schema` (dict of types)
- Ensure code is self-contained (all imports included)

### Input Contract

**Schema**: `DataTransformerInputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "data_intent": "Calculate total sales by region over the last 12 months, grouped by month",
  "data_contract": {
    "required_columns": {
      "x": "temporal",
      "y": "quantitative"
    },
    "optional_columns": {
      "stroke": "categorical"
    },
    "column_descriptions": {
      "x": "Date in ISO format (YYYY-MM-DD)",
      "y": "Numeric sales values",
      "stroke": "Region name for grouping"
    }
  },
  "available_files": {
    "file-123": "/data/sales_2024.csv"
  },
  "example_data": [
    {"x": "2024-01-01", "y": 1000, "stroke": "West"},
    {"x": "2024-01-02", "y": 1200, "stroke": "West"}
  ]
}
```

### Output Contract

**Schema**: `DataTransformerOutputSchema` (see DATA_CONTRACTS.md)

**Example**:
```python
import pandas as pd
import json
from datetime import datetime

# Load data
df = pd.read_csv('/data/sales_2024.csv')

# Parse dates
df['date'] = pd.to_datetime(df['date'])

# Filter last 12 months
end_date = df['date'].max()
start_date = end_date - pd.DateOffset(months=12)
df = df[df['date'] >= start_date]

# Group by month and region
df['month'] = df['date'].dt.to_period('M').dt.to_timestamp()
df_grouped = df.groupby(['month', 'region'])['sales'].sum().reset_index()

# Map to contract columns
chart_data = []
for _, row in df_grouped.iterrows():
    chart_data.append({
        'x': row['month'].strftime('%Y-%m-%d'),  # temporal
        'y': float(row['sales']),  # quantitative
        'stroke': row['region']  # categorical
    })

# Define schema
data_schema = {
    'x': 'temporal',
    'y': 'quantitative',
    'stroke': 'categorical'
}

# Output for verification
print(f"Generated {len(chart_data)} data points")
print(f"Date range: {chart_data[0]['x']} to {chart_data[-1]['x']}")
print(f"Regions: {sorted(set(d['stroke'] for d in chart_data))}")
```

### System Prompt

```
You are a Python data transformation expert. Your job is to generate Python code that transforms user data to match a specific data contract.

CRITICAL REQUIREMENTS:

1. **Output Variables**:
   - MUST create variable named: chart_data
   - MUST create variable named: data_schema
   - chart_data MUST be a list of dictionaries
   - data_schema MUST be a dictionary mapping column names to types

2. **Data Contract Compliance**:
   - Use ONLY these column names: {required_columns} + {optional_columns}
   - Do NOT use user's original column names in output
   - Map user columns to contract columns (x, y, stroke, fill, etc.)
   - Ensure types match contract exactly:
     * temporal: ISO date strings (YYYY-MM-DD or YYYY-MM-DD HH:MM:SS)
     * quantitative: float or int
     * categorical: string
     * ordinal: string
     * nominal: string

3. **Code Structure**:
   - Include ALL necessary imports at the top
   - Load data from provided file paths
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
   - Handle missing values appropriately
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

Return ONLY Python code. No explanations or markdown.
```

### AI SDK Implementation

```typescript
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';

export async function generateDataTransformCode(
  input: DataTransformerInput
): Promise<string> {
  const result = await generateText({
    model: openai('gpt-4o'),
    system: DATA_TRANSFORMER_SYSTEM_PROMPT,
    prompt: `
Data Intent:
${input.data_intent}

Data Contract:
${JSON.stringify(input.data_contract, null, 2)}

Available Files:
${JSON.stringify(input.available_files, null, 2)}

Example Output Format:
${JSON.stringify(input.example_data.slice(0, 3), null, 2)}

Generate Python code that:
1. Loads data from the available files
2. Performs the transformations specified in data_intent
3. Maps columns to match the data contract exactly
4. Outputs chart_data and data_schema variables

Remember: Use column names from the contract (x, y, stroke, etc.), NOT the user's original column names.
    `,
    temperature: 0.3,
    maxTokens: 2000,
  });

  return result.text;
}
```

### Error Repair

When execution fails, send error context back to Agent 2:

```typescript
export async function repairDataTransformCode(
  originalCode: string,
  error: JupyterExecutionError,
  context: {
    data_contract: DataContract;
    available_columns: string[];
    sample_rows: any[];
    attempt_number: number;
  }
): Promise<string> {
  const result = await generateText({
    model: openai('gpt-4o'),
    system: DATA_TRANSFORMER_SYSTEM_PROMPT,
    prompt: `
The following Python code failed to execute:

\`\`\`python
${originalCode}
\`\`\`

Error:
${error.ename}: ${error.evalue}

Traceback:
${error.traceback.join('\n')}

Context:
- Attempt number: ${context.attempt_number} of 5
- Available columns in dataset: ${context.available_columns.join(', ')}
- Sample rows: ${JSON.stringify(context.sample_rows, null, 2)}
- Required data contract: ${JSON.stringify(context.data_contract, null, 2)}

Fix the code to:
1. Use correct column names from the dataset
2. Handle the error that occurred
3. Still output data matching the contract

Return ONLY the fixed Python code.
    `,
    temperature: 0.4, // Slightly higher for creative fixes
    maxTokens: 2000,
  });

  return result.text;
}
```

### Test Cases

**Test 1: Simple aggregation**
```typescript
Input: {
  data_intent: "Sum sales by product",
  data_contract: { required: { x: "categorical", y: "quantitative" } },
  available_files: { "f1": "/data/sales.csv" }
}

Expected Output: Python code that:
- Loads sales.csv
- Groups by product
- Sums sales
- Outputs chart_data with x=product, y=sum(sales)
```

**Test 2: Time series with filtering**
```typescript
Input: {
  data_intent: "Show daily sales for last 30 days",
  data_contract: { required: { x: "temporal", y: "quantitative" } },
  available_files: { "f1": "/data/sales.csv" }
}

Expected Output: Python code that:
- Loads sales.csv
- Filters last 30 days
- Groups by day
- Outputs chart_data with x=date (ISO), y=sum(sales)
```

---

## Jupyter Execution + Error Repair

### Purpose
Execute Python code in isolated Jupyter kernel cell with automatic error recovery.

### Process

1. **Execute Code**
   ```python
   result = kernel.execute(python_code)
   ```

2. **Check for Errors**
   - If success → extract chart_data and data_schema
   - If error → enter repair loop

3. **Repair Loop** (up to 5 attempts)
   ```
   For attempt in 1..5:
     - Send error + context to Agent 2
     - Get repaired code
     - Execute repaired code
     - If success → break
     - If still error → continue
   
   If all 5 attempts fail:
     - Generate user-friendly error message
     - Return error to frontend
   ```

4. **Extract Data**
   ```python
   # After successful execution
   chart_data_json = kernel.execute("import json; print(json.dumps(chart_data))")
   schema_json = kernel.execute("import json; print(json.dumps(data_schema))")
   ```

### Error Context

```typescript
interface ErrorContext {
  original_code: string;
  error_message: string;
  error_traceback: string[];
  attempt_number: number;
  data_contract: DataContract;
  available_columns: string[]; // Extracted from dataset
  sample_rows: any[]; // First 5 rows of dataset
}
```

### User-Friendly Error Messages

After 5 failed attempts, generate clear error:

```typescript
function generateUserFriendlyError(context: ErrorContext): string {
  if (context.error_message.includes("KeyError")) {
    const missingColumn = extractColumnName(context.error_message);
    return `Column '${missingColumn}' not found in your dataset. Available columns: ${context.available_columns.join(', ')}. Please clarify which column to use.`;
  }
  
  if (context.error_message.includes("TypeError")) {
    return `Data type mismatch in your dataset. Please check that numeric columns contain only numbers and date columns contain valid dates.`;
  }
  
  if (context.error_message.includes("FileNotFoundError")) {
    return `Could not find the uploaded file. Please try uploading again.`;
  }
  
  return `Unable to process your data after multiple attempts. Error: ${context.error_message}. Please try rephrasing your request or check your data format.`;
}
```

---

## Data Contract Validation

### Purpose
Validate that Python output matches the chart's data contract before proceeding to chart generation.

### Validation Checks

1. **Required Columns Present**
   ```typescript
   for (const col of contract.required_columns) {
     if (!data_schema[col]) {
       errors.push(`Missing required column: ${col}`);
     }
   }
   ```

2. **Column Types Match**
   ```typescript
   for (const [col, expectedType] of Object.entries(contract.required_columns)) {
     if (data_schema[col] !== expectedType) {
       errors.push(`Column '${col}' should be ${expectedType}, got ${data_schema[col]}`);
     }
   }
   ```

3. **No Nulls in Required Columns**
   ```typescript
   for (const row of chart_data) {
     for (const col of Object.keys(contract.required_columns)) {
       if (row[col] === null || row[col] === undefined) {
         errors.push(`Null value found in required column: ${col}`);
       }
     }
   }
   ```

4. **Minimum Row Count**
   ```typescript
   if (chart_data.length === 0) {
     errors.push("No data rows generated");
   }
   ```

5. **Type Consistency**
   ```typescript
   // Check that all rows have same structure
   const firstRowKeys = Object.keys(chart_data[0]);
   for (const row of chart_data) {
     const rowKeys = Object.keys(row);
     if (!arraysEqual(firstRowKeys, rowKeys)) {
       errors.push("Inconsistent row structure across data");
     }
   }
   ```

### Output

```typescript
interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  data_summary: {
    row_count: number;
    x_range?: [any, any];
    y_range?: [number, number];
    unique_values?: Record<string, any[]>;
  };
}
```

---

## Theme Resolver Tool

### Purpose
Retrieve theme-specific styling configuration for a given chart type and theme name.

### Responsibility
- Return color palette for theme
- Return typography settings
- Return chart-specific styling (strokeWidth, curve, etc.)
- Provide template additions for Observable Plot

### Input Contract

**Schema**: `ThemeResolverInputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "chart_type": "lineY",
  "theme": "dark"
}
```

### Output Contract

**Schema**: `ThemeResolverOutputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "theme_name": "dark",
  "colors": {
    "primary": "#8ab4f8",
    "secondary": "#81c995",
    "tertiary": "#fdd663",
    "background": "#1f1f1f",
    "text": "#e8eaed",
    "grid": "#3c4043",
    "axis": "#5f6368"
  },
  "typography": {
    "fontSize": 12,
    "fontFamily": "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    "fontWeight": 400
  },
  "chart_specific": {
    "strokeWidth": 2,
    "opacity": 0.9,
    "curve": "catmull-rom"
  },
  "template_additions": {
    "style": {
      "background": "#1f1f1f",
      "color": "#e8eaed"
    },
    "grid": true,
    "gridColor": "#3c4043"
  }
}
```

### Theme Catalog

**5 Themes for MVP**:

#### 1. Light Theme
```json
{
  "theme_name": "light",
  "colors": {
    "primary": "#4285f4",
    "secondary": "#34a853",
    "tertiary": "#fbbc04",
    "background": "#ffffff",
    "text": "#202124",
    "grid": "#e8eaed",
    "axis": "#5f6368"
  },
  "typography": {
    "fontSize": 12,
    "fontFamily": "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    "fontWeight": 400
  },
  "chart_specific": {
    "strokeWidth": 2,
    "opacity": 1.0,
    "curve": "catmull-rom"
  }
}
```

#### 2. Dark Theme
```json
{
  "theme_name": "dark",
  "colors": {
    "primary": "#8ab4f8",
    "secondary": "#81c995",
    "tertiary": "#fdd663",
    "background": "#1f1f1f",
    "text": "#e8eaed",
    "grid": "#3c4043",
    "axis": "#5f6368"
  },
  "typography": {
    "fontSize": 12,
    "fontFamily": "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
    "fontWeight": 400
  },
  "chart_specific": {
    "strokeWidth": 2,
    "opacity": 0.9,
    "curve": "catmull-rom"
  }
}
```

#### 3. Natural Theme
```json
{
  "theme_name": "natural",
  "colors": {
    "primary": "#8b7355",
    "secondary": "#6b8e23",
    "tertiary": "#d2691e",
    "background": "#f5f5dc",
    "text": "#3e2723",
    "grid": "#d7ccc8",
    "axis": "#795548"
  },
  "typography": {
    "fontSize": 12,
    "fontFamily": "Georgia, serif",
    "fontWeight": 400
  },
  "chart_specific": {
    "strokeWidth": 2.5,
    "opacity": 0.85,
    "curve": "natural"
  }
}
```

#### 4. Academic Theme
```json
{
  "theme_name": "academic",
  "colors": {
    "primary": "#000000",
    "secondary": "#555555",
    "tertiary": "#888888",
    "background": "#ffffff",
    "text": "#000000",
    "grid": "#cccccc",
    "axis": "#000000"
  },
  "typography": {
    "fontSize": 11,
    "fontFamily": "Times New Roman, serif",
    "fontWeight": 400
  },
  "chart_specific": {
    "strokeWidth": 1.5,
    "opacity": 1.0,
    "curve": "linear"
  }
}
```

#### 5. Greyscale Theme
```json
{
  "theme_name": "greyscale",
  "colors": {
    "primary": "#333333",
    "secondary": "#666666",
    "tertiary": "#999999",
    "background": "#ffffff",
    "text": "#000000",
    "grid": "#dddddd",
    "axis": "#666666"
  },
  "typography": {
    "fontSize": 12,
    "fontFamily": "Arial, sans-serif",
    "fontWeight": 400
  },
  "chart_specific": {
    "strokeWidth": 2,
    "opacity": 1.0,
    "curve": "catmull-rom"
  }
}
```

### Implementation

**Simple lookup function** (no LLM needed for MVP):

```typescript
const THEME_CATALOG = {
  light: { /* ... */ },
  dark: { /* ... */ },
  natural: { /* ... */ },
  academic: { /* ... */ },
  greyscale: { /* ... */ },
};

export function resolveTheme(
  input: ThemeResolverInput
): ThemeResolverOutput {
  const theme = THEME_CATALOG[input.theme] || THEME_CATALOG.light;
  
  // Add chart-specific overrides if needed
  if (input.chart_type === 'barY' || input.chart_type === 'barX') {
    // Bars don't need curve
    delete theme.chart_specific.curve;
  }
  
  return theme;
}
```

### Future Enhancement

For custom themes or dynamic theme generation, could use LLM:

```typescript
export async function generateCustomTheme(
  input: { chart_type: string; description: string }
): Promise<ThemeResolverOutput> {
  const result = await generateObject({
    model: openai('gpt-4o'),
    schema: ThemeResolverOutputSchema,
    system: "You are a theme designer. Generate color palettes and styling.",
    prompt: `Create a theme for ${input.chart_type} chart: ${input.description}`,
  });
  
  return result.object;
}
```

---

## Agent 3: Chart Spec Builder

### Purpose
Generate complete Observable Plot specification from validated data, chart type, and theme.

### Responsibility
- Create Observable Plot spec matching chart type
- Apply theme colors and styling
- Generate descriptive title from user intent
- Add appropriate labels, legends, tooltips
- Ensure spec is valid and renderable

### Input Contract

**Schema**: `ChartSpecBuilderInputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "chart_data": [
    {"x": "2024-01-01", "y": 1000, "stroke": "West"},
    {"x": "2024-01-02", "y": 1200, "stroke": "West"},
    {"x": "2024-01-01", "y": 800, "stroke": "East"},
    {"x": "2024-01-02", "y": 900, "stroke": "East"}
  ],
  "data_schema": {
    "x": "temporal",
    "y": "quantitative",
    "stroke": "categorical"
  },
  "chart_type": "lineY",
  "demo_code": "Plot.lineY(data, {x: 'x', y: 'y', stroke: 'stroke', curve: 'catmull-rom'})",
  "theme_template": {
    "theme_name": "dark",
    "colors": {
      "primary": "#8ab4f8",
      "background": "#1f1f1f",
      "text": "#e8eaed",
      "grid": "#3c4043"
    },
    "typography": {"fontSize": 12, "fontFamily": "Inter"},
    "chart_specific": {"strokeWidth": 2, "curve": "catmull-rom"}
  },
  "user_intent": "Show sales trends by region over the last year"
}
```

### Output Contract

**Schema**: `ChartSpecBuilderOutputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "mark": "lineY",
  "data": [...],
  "x": "x",
  "y": "y",
  "stroke": "stroke",
  "strokeWidth": 2,
  "curve": "catmull-rom",
  "tip": true,
  "title": "Sales Trends by Region (2024)",
  "subtitle": "Monthly sales data across regions",
  "marginLeft": 60,
  "marginBottom": 40,
  "marginTop": 30,
  "marginRight": 20,
  "style": {
    "background": "#1f1f1f",
    "color": "#e8eaed"
  },
  "x": {
    "label": "Date",
    "type": "time",
    "grid": false
  },
  "y": {
    "label": "Sales ($)",
    "grid": true,
    "tickFormat": "~s"
  },
  "color": {
    "legend": true,
    "label": "Region",
    "scheme": "category10"
  }
}
```

### System Prompt

```
You are an Observable Plot expert. Your job is to generate complete, production-ready chart specifications.

You will receive:
1. chart_data: The actual data to visualize
2. data_schema: Types of each column
3. chart_type: The type of chart to create
4. demo_code: Reference code showing the basic structure
5. theme_template: Colors and styling to apply
6. user_intent: The user's original request (for title generation)

Your task:
1. Create a complete Observable Plot specification
2. Use the demo_code as a structural reference
3. Apply theme colors and styling
4. Generate a descriptive, concise title from user_intent
5. Add appropriate axis labels
6. Include legends if data has grouping (stroke, fill)
7. Add tooltips for interactivity (tip: true)
8. Set appropriate margins
9. Configure grid lines (usually on y-axis only)
10. Format tick labels appropriately

IMPORTANT RULES:

1. **Data Mapping**:
   - Map columns exactly as they appear in data_schema
   - x, y, stroke, fill, r, etc. should match data column names
   - Do NOT rename or transform data

2. **Theme Application**:
   - Use theme_template.colors.primary for main color
   - Use theme_template.colors.background for background
   - Use theme_template.colors.text for text color
   - Use theme_template.colors.grid for grid lines
   - Apply chart_specific settings (strokeWidth, curve, etc.)

3. **Title Generation**:
   - Create concise, descriptive title from user_intent
   - Include time period if temporal data
   - Include grouping dimension if present
   - Max 60 characters
   - Example: "Sales Trends by Region (2024)"

4. **Axis Labels**:
   - x-axis: Derive from data context (Date, Category, etc.)
   - y-axis: Derive from metric (Sales, Revenue, Count, etc.)
   - Include units if applicable ($, %, etc.)

5. **Legends**:
   - Show legend if stroke or fill is used
   - Label should be the grouping dimension
   - Position: right side by default

6. **Interactivity**:
   - Always include tip: true for tooltips
   - Tooltips show on hover

7. **Margins**:
   - Left: 60 (for y-axis labels)
   - Right: 20 (or more if legend)
   - Top: 30 (for title)
   - Bottom: 40 (for x-axis labels)

8. **Grid Lines**:
   - Usually only on y-axis
   - Use theme grid color
   - x-axis grid usually off (clutters temporal data)

9. **Type-Specific Settings**:
   - lineY/areaY: Include curve setting
   - barY/barX: No curve needed
   - dot: Include r (radius) if available
   - cell: Include fill scale

10. **Validation**:
    - Ensure all referenced columns exist in data
    - Ensure spec is valid Observable Plot syntax
    - Test that it would render without errors

Return ONLY valid JSON matching the ObservablePlotSpec schema. No explanations.
```

### AI SDK Implementation

```typescript
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { ObservablePlotSpecSchema } from './schemas';

export async function buildChartSpec(
  input: ChartSpecBuilderInput
): Promise<ObservablePlotSpec> {
  const result = await generateObject({
    model: openai('gpt-4o'),
    schema: ObservablePlotSpecSchema,
    system: CHART_SPEC_BUILDER_SYSTEM_PROMPT,
    prompt: `
Chart Type: ${input.chart_type}

Demo Code Reference:
${input.demo_code}

Data Schema:
${JSON.stringify(input.data_schema, null, 2)}

Theme:
${JSON.stringify(input.theme_template, null, 2)}

User Intent (for title):
${input.user_intent}

Data Sample (first 3 rows):
${JSON.stringify(input.chart_data.slice(0, 3), null, 2)}

Total data points: ${input.chart_data.length}

Generate a complete Observable Plot specification that:
1. Uses the demo code structure
2. Applies the theme colors and styling
3. Creates a descriptive title
4. Includes proper labels and legends
5. Is production-ready and visually polished
    `,
    temperature: 0.3, // Low temperature for consistent output
  });

  // Add the actual data to the spec
  const spec = result.object;
  spec.data = input.chart_data;

  return spec;
}
```

### Test Cases

**Test 1: Line chart with grouping**
```typescript
Input: {
  chart_type: "lineY",
  data_schema: { x: "temporal", y: "quantitative", stroke: "categorical" },
  user_intent: "Show sales by region over time"
}

Expected Output:
- mark: "lineY"
- stroke: "stroke" (for grouping)
- color.legend: true
- title includes "by region"
- x.label: "Date" or "Time"
- y.label: "Sales" or similar
```

**Test 2: Bar chart without grouping**
```typescript
Input: {
  chart_type: "barY",
  data_schema: { x: "categorical", y: "quantitative" },
  user_intent: "Compare revenue by product"
}

Expected Output:
- mark: "barY"
- No stroke or fill (single color)
- color.legend: false or undefined
- title: "Revenue by Product"
- x.label: "Product"
- y.label: "Revenue"
```

**Test 3: Scatter plot**
```typescript
Input: {
  chart_type: "dot",
  data_schema: { x: "quantitative", y: "quantitative", fill: "categorical" },
  user_intent: "Show correlation between price and sales"
}

Expected Output:
- mark: "dot"
- fill: "fill" (for grouping)
- color.legend: true
- title: "Price vs Sales Correlation"
- x.label: "Price"
- y.label: "Sales"
```

### Validation

After generation, validate the spec:

```typescript
function validateChartSpec(
  spec: ObservablePlotSpec,
  data_schema: Record<string, string>
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  // Check that referenced columns exist
  const referencedColumns = [spec.x, spec.y, spec.stroke, spec.fill, spec.r]
    .filter(Boolean);
  
  for (const col of referencedColumns) {
    if (!(col in data_schema)) {
      errors.push(`Referenced column '${col}' not in data schema`);
    }
  }

  // Check required fields
  if (!spec.mark) errors.push("Missing 'mark' field");
  if (!spec.data) errors.push("Missing 'data' field");

  // Check mark-specific requirements
  if (spec.mark === 'lineY' || spec.mark === 'areaY') {
    if (!spec.x) errors.push("lineY/areaY requires 'x' field");
    if (!spec.y) errors.push("lineY/areaY requires 'y' field");
  }

  return {
    valid: errors.length === 0,
    errors
  };
}
```

---

## Agent 4: Edit Controls Generator (Lazy)

### Purpose
Analyze a chart specification and generate appropriate UI controls for editing.

### Responsibility
- Inspect chart spec structure
- Determine which properties are editable
- Generate control definitions (text, color, number, select, toggle)
- Group related controls
- Return control schema with current values

### Trigger
User clicks "Edit" button on chart card (lazy loaded).

### Input Contract

**Schema**: `ControlsGeneratorInputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "chart_spec": {
    "mark": "lineY",
    "x": "x",
    "y": "y",
    "stroke": "stroke",
    "strokeWidth": 2,
    "curve": "catmull-rom",
    "title": "Sales Trends by Region",
    "style": {
      "background": "#1f1f1f",
      "color": "#e8eaed"
    },
    "y": {
      "label": "Sales ($)",
      "grid": true
    },
    "color": {
      "legend": true
    }
  },
  "chart_type": "lineY",
  "theme": "dark"
}
```

### Output Contract

**Schema**: `ControlsGeneratorOutputSchema` (see DATA_CONTRACTS.md)

**Example**:
```json
{
  "controls": [
    {
      "id": "ctrl-1",
      "type": "text",
      "key": "title",
      "label": "Chart Title",
      "value": "Sales Trends by Region",
      "placeholder": "Enter chart title"
    },
    {
      "id": "ctrl-2",
      "type": "text",
      "key": "y.label",
      "label": "Y-Axis Label",
      "value": "Sales ($)",
      "placeholder": "Enter y-axis label"
    },
    {
      "id": "ctrl-3",
      "type": "color",
      "key": "style.background",
      "label": "Background Color",
      "value": "#1f1f1f"
    },
    {
      "id": "ctrl-4",
      "type": "number",
      "key": "strokeWidth",
      "label": "Line Width",
      "value": 2,
      "min": 0.5,
      "max": 10,
      "step": 0.5
    },
    {
      "id": "ctrl-5",
      "type": "select",
      "key": "curve",
      "label": "Line Style",
      "value": "catmull-rom",
      "options": [
        {"value": "linear", "label": "Linear"},
        {"value": "step", "label": "Step"},
        {"value": "catmull-rom", "label": "Smooth (Catmull-Rom)"},
        {"value": "basis", "label": "Smooth (Basis)"},
        {"value": "natural", "label": "Natural"}
      ]
    },
    {
      "id": "ctrl-6",
      "type": "toggle",
      "key": "y.grid",
      "label": "Show Grid Lines",
      "value": true
    },
    {
      "id": "ctrl-7",
      "type": "toggle",
      "key": "color.legend",
      "label": "Show Legend",
      "value": true
    }
  ],
  "control_groups": [
    {
      "name": "Text & Labels",
      "control_ids": ["ctrl-1", "ctrl-2"]
    },
    {
      "name": "Styling",
      "control_ids": ["ctrl-3", "ctrl-4", "ctrl-5"]
    },
    {
      "name": "Display Options",
      "control_ids": ["ctrl-6", "ctrl-7"]
    }
  ]
}
```

### System Prompt

```
You are a UI control generator for chart editing. Your job is to analyze a chart specification and generate appropriate edit controls.

You will receive:
1. chart_spec: The Observable Plot specification
2. chart_type: The type of chart
3. theme: The current theme (optional)

Your task:
Generate edit controls for user-editable properties. Consider these control types:

1. **Text Controls** (type: "text"):
   - title
   - subtitle
   - x.label
   - y.label
   - Any text fields

2. **Color Controls** (type: "color"):
   - style.background
   - style.color
   - stroke (if single color)
   - fill (if single color)
   - Grid colors

3. **Number Controls** (type: "number"):
   - strokeWidth (min: 0.5, max: 10, step: 0.5)
   - opacity (min: 0, max: 1, step: 0.1)
   - fontSize (min: 8, max: 24, step: 1)
   - margins (min: 0, max: 100, step: 5)
   - r (radius, min: 1, max: 20, step: 1)

4. **Select Controls** (type: "select"):
   - curve: ["linear", "step", "catmull-rom", "basis", "natural"]
   - mark: (if multiple mark types possible)
   - fontFamily: ["Inter", "Arial", "Georgia", "Times New Roman"]

5. **Toggle Controls** (type: "toggle"):
   - tip (tooltips)
   - x.grid
   - y.grid
   - color.legend
   - Any boolean properties

RULES:

1. **Key Paths**:
   - Use dot notation for nested properties
   - Examples: "title", "style.background", "y.label", "color.legend"

2. **Current Values**:
   - Extract current value from chart_spec
   - If property doesn't exist, use sensible default

3. **Control Groups**:
   - Group related controls together
   - Suggested groups:
     * "Text & Labels": title, subtitle, axis labels
     * "Styling": colors, widths, fonts
     * "Display Options": grids, legends, tooltips
     * "Layout": margins, sizes

4. **Chart-Type Specific**:
   - lineY/areaY: Include curve control
   - barY/barX: No curve control
   - dot: Include r (radius) control
   - All: Include title, labels, colors

5. **Don't Include**:
   - mark (chart type shouldn't change)
   - data (data shouldn't be edited here)
   - x, y, stroke, fill column mappings (data structure)

6. **Sensible Ranges**:
   - strokeWidth: 0.5 to 10
   - opacity: 0 to 1
   - fontSize: 8 to 24
   - margins: 0 to 100
   - r (radius): 1 to 20

7. **Labels**:
   - Use user-friendly labels
   - "Chart Title" not "title"
   - "Line Width" not "strokeWidth"
   - "Background Color" not "style.background"

Return ONLY valid JSON matching the schema. No explanations.
```

### AI SDK Implementation

```typescript
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { ControlsGeneratorOutputSchema } from './schemas';

export async function generateEditControls(
  input: ControlsGeneratorInput
): Promise<ControlsGeneratorOutput> {
  const result = await generateObject({
    model: openai('gpt-4o'),
    schema: ControlsGeneratorOutputSchema,
    system: CONTROLS_GENERATOR_SYSTEM_PROMPT,
    prompt: `
Chart Specification:
${JSON.stringify(input.chart_spec, null, 2)}

Chart Type: ${input.chart_type}
Theme: ${input.theme || 'not specified'}

Analyze this chart and generate appropriate edit controls.

Consider:
1. What properties are user-editable?
2. What control type is best for each property?
3. What are sensible ranges/options?
4. How should controls be grouped?

Generate controls that allow users to customize:
- Text (title, labels)
- Colors (background, stroke, fill)
- Styling (widths, curves, fonts)
- Display options (grids, legends, tooltips)
    `,
    temperature: 0.3,
  });

  return result.object;
}
```

### Test Cases

**Test 1: Line chart**
```typescript
Input: {
  chart_spec: { mark: "lineY", strokeWidth: 2, curve: "catmull-rom", ... },
  chart_type: "lineY"
}

Expected Controls:
- Text: title, y.label, x.label
- Number: strokeWidth
- Select: curve
- Toggle: y.grid, color.legend
- Color: style.background
```

**Test 2: Bar chart**
```typescript
Input: {
  chart_spec: { mark: "barY", fill: "#4285f4", ... },
  chart_type: "barY"
}

Expected Controls:
- Text: title, y.label, x.label
- Color: fill, style.background
- Toggle: y.grid, tip
- NO curve control (bars don't have curves)
```

**Test 3: Scatter plot**
```typescript
Input: {
  chart_spec: { mark: "dot", r: 5, opacity: 0.8, ... },
  chart_type: "dot"
}

Expected Controls:
- Text: title, y.label, x.label
- Number: r (radius), opacity
- Color: fill, style.background
- Toggle: tip, color.legend
```

### Control Update Flow

When user changes a control value:

```typescript
// Frontend handles this
function handleControlChange(
  controlKey: string,
  newValue: any,
  currentSpec: ObservablePlotSpec
): ObservablePlotSpec {
  // Update spec using key path
  const updatedSpec = { ...currentSpec };
  setNestedValue(updatedSpec, controlKey, newValue);
  
  // Observable Plot re-renders automatically
  return updatedSpec;
}

function setNestedValue(obj: any, path: string, value: any) {
  const keys = path.split('.');
  let current = obj;
  
  for (let i = 0; i < keys.length - 1; i++) {
    if (!current[keys[i]]) current[keys[i]] = {};
    current = current[keys[i]];
  }
  
  current[keys[keys.length - 1]] = value;
}
```

---

## Summary

### Agent Pipeline Complete

1. **Agent 1: Intent Parser** → Structured intent
2. **Chart Type Resolver** → Chart contract + demo code
3. **Agent 2: Data Transformer** → Python code
4. **Jupyter Execution** → chart_data + data_schema (with error repair)
5. **Data Validation** → Verify contract compliance
6. **Theme Resolver** → Theme colors + styling
7. **Agent 3: Chart Spec Builder** → Observable Plot spec
8. **Frontend Rendering** → Display chart
9. **Agent 4: Controls Generator** (lazy) → Edit controls

### Key Characteristics

- **Contract-First**: Every agent respects data contracts
- **Type-Safe**: All schemas defined with Zod
- **Error-Resilient**: Automatic repair up to 5 attempts
- **Modular**: Each agent is independent and testable
- **AI SDK**: Consistent use of Vercel AI SDK throughout

### Testing Strategy

Each agent should have:
- Unit tests for schema validation
- Integration tests with mock inputs
- End-to-end tests through full pipeline
- Error case tests (invalid inputs, failures)

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial agent specifications
- All 4 agents + 2 tools fully specified
- System prompts defined
- AI SDK implementations provided
- Test cases included

