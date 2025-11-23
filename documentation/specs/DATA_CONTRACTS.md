# Data Contracts Specification

## Overview

This document defines all data structures, schemas, and contracts used throughout the Narrative system. All schemas are defined using TypeScript/Zod for type safety and validation.

---

## Core Data Structures

### Thread

A thread represents a single conversation with associated chart and code.

```typescript
import { z } from 'zod';

export const ThreadSchema = z.object({
  id: z.string().uuid(),
  spool_id: z.string().uuid(),
  title: z.string().min(1).max(200),
  summary: z.string().max(500).optional(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  is_minimized: z.boolean().default(false),
  cell_number: z.number().int().positive(),
  messages: z.array(z.lazy(() => MessageSchema)),
  chart_card: z.lazy(() => ChartCardSchema).nullable(),
  python_code: z.string().optional(),
});

export type Thread = z.infer<typeof ThreadSchema>;
```

### Message

A message represents a single user or AI message in a thread.

```typescript
export const MessageSchema = z.object({
  id: z.string().uuid(),
  thread_id: z.string().uuid(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  badges: z.array(z.lazy(() => BadgeSchema)).optional(),
  timestamp: z.string().datetime(),
});

export type Message = z.infer<typeof MessageSchema>;
```

### Badge

A badge represents a user-selected option (chart type, theme, etc.).

```typescript
export const BadgeSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['chart_type', 'theme', 'option']),
  label: z.string(),
  value: z.string(),
  prompt_injection: z.string(),
  removable: z.boolean().default(true),
});

export type Badge = z.infer<typeof BadgeSchema>;
```

### ChartCard

A chart card contains the chart specification and associated data.

```typescript
export const ChartCardSchema = z.object({
  id: z.string().uuid(),
  thread_id: z.string().uuid(),
  chart_spec: z.lazy(() => ObservablePlotSpecSchema),
  data: z.array(z.record(z.any())),
  data_schema: z.record(z.string()),
  edit_controls: z.array(z.lazy(() => EditControlSchema)).optional(),
  is_edit_drawer_open: z.boolean().default(false),
  controls_loaded: z.boolean().default(false),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export type ChartCard = z.infer<typeof ChartCardSchema>;
```

### ObservablePlotSpec

Observable Plot chart specification.

```typescript
export const ObservablePlotSpecSchema = z.object({
  mark: z.string(),
  data: z.array(z.record(z.any())),
  x: z.string().optional(),
  y: z.string().optional(),
  stroke: z.string().optional(),
  fill: z.string().optional(),
  r: z.string().optional(),
  text: z.string().optional(),
  title: z.string().optional(),
  subtitle: z.string().optional(),
  curve: z.string().optional(),
  strokeWidth: z.number().optional(),
  opacity: z.number().min(0).max(1).optional(),
  tip: z.boolean().optional(),
  marginLeft: z.number().optional(),
  marginRight: z.number().optional(),
  marginTop: z.number().optional(),
  marginBottom: z.number().optional(),
  style: z.record(z.any()).optional(),
  marks: z.array(z.any()).optional(),
  color: z.object({
    legend: z.boolean().optional(),
    label: z.string().optional(),
  }).optional(),
});

export type ObservablePlotSpec = z.infer<typeof ObservablePlotSpecSchema>;
```

### EditControl

Edit control definition for chart customization.

```typescript
export const EditControlSchema = z.object({
  id: z.string().uuid(),
  type: z.enum(['text', 'color', 'select', 'number', 'toggle']),
  key: z.string(), // Path in chart_spec (e.g., "title", "style.stroke")
  label: z.string(),
  value: z.any(),
  options: z.array(z.object({
    value: z.string(),
    label: z.string(),
  })).optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  step: z.number().optional(),
  placeholder: z.string().optional(),
});

export type EditControl = z.infer<typeof EditControlSchema>;
```

---

## Agent Input/Output Contracts

### Agent 1: Intent Parser

**Input Schema**
```typescript
export const IntentParserInputSchema = z.object({
  user_message: z.string().min(1),
  badges: z.array(BadgeSchema),
});

export type IntentParserInput = z.infer<typeof IntentParserInputSchema>;
```

**Output Schema**
```typescript
export const IntentParserOutputSchema = z.object({
  data_intent: z.string(),
  chart_type_hint: z.string().optional(),
  theme: z.string().default('light'),
  x_axis_intent: z.string().optional(),
  y_axis_intent: z.string().optional(),
  grouping_intent: z.string().optional(),
  options: z.object({
    include_summary: z.boolean().default(false),
    include_footnote: z.boolean().default(false),
  }),
});

export type IntentParserOutput = z.infer<typeof IntentParserOutputSchema>;
```

### Chart Type Resolver Tool

**Input Schema**
```typescript
export const ChartTypeResolverInputSchema = z.object({
  data_intent: z.string(),
  chart_type_hint: z.string().optional(),
  x_axis_intent: z.string().optional(),
  y_axis_intent: z.string().optional(),
});

export type ChartTypeResolverInput = z.infer<typeof ChartTypeResolverInputSchema>;
```

**Output Schema**
```typescript
export const DataContractSchema = z.object({
  required_columns: z.record(z.enum(['temporal', 'quantitative', 'categorical', 'ordinal', 'nominal'])),
  optional_columns: z.record(z.enum(['temporal', 'quantitative', 'categorical', 'ordinal', 'nominal'])).optional(),
  column_descriptions: z.record(z.string()),
});

export const ChartTypeResolverOutputSchema = z.object({
  chart_type: z.string(),
  chart_name: z.string(),
  confidence: z.number().min(0).max(1),
  data_contract: DataContractSchema,
  example_data: z.array(z.record(z.any())),
  demo_code: z.string(),
});

export type ChartTypeResolverOutput = z.infer<typeof ChartTypeResolverOutputSchema>;
```

### Agent 2: Data Transformer

**Input Schema**
```typescript
export const DataTransformerInputSchema = z.object({
  data_intent: z.string(),
  data_contract: DataContractSchema,
  available_files: z.record(z.string()), // file_id -> path
  example_data: z.array(z.record(z.any())),
});

export type DataTransformerInput = z.infer<typeof DataTransformerInputSchema>;
```

**Output Schema**
```typescript
export const DataTransformerOutputSchema = z.object({
  python_code: z.string(),
});

export type DataTransformerOutput = z.infer<typeof DataTransformerOutputSchema>;
```

### Jupyter Execution Result

**Schema**
```typescript
export const JupyterExecutionResultSchema = z.object({
  success: z.boolean(),
  chart_data: z.array(z.record(z.any())).optional(),
  data_schema: z.record(z.string()).optional(),
  stdout: z.string().optional(),
  stderr: z.string().optional(),
  error: z.object({
    ename: z.string(),
    evalue: z.string(),
    traceback: z.array(z.string()),
  }).optional(),
});

export type JupyterExecutionResult = z.infer<typeof JupyterExecutionResultSchema>;
```

### Data Contract Validation Result

**Schema**
```typescript
export const ValidationResultSchema = z.object({
  valid: z.boolean(),
  errors: z.array(z.string()),
  warnings: z.array(z.string()),
  data_summary: z.object({
    row_count: z.number(),
    x_range: z.tuple([z.any(), z.any()]).optional(),
    y_range: z.tuple([z.number(), z.number()]).optional(),
    unique_values: z.record(z.array(z.any())).optional(),
  }).optional(),
});

export type ValidationResult = z.infer<typeof ValidationResultSchema>;
```

### Theme Resolver Tool

**Input Schema**
```typescript
export const ThemeResolverInputSchema = z.object({
  chart_type: z.string(),
  theme: z.enum(['light', 'dark', 'natural', 'academic', 'greyscale']),
});

export type ThemeResolverInput = z.infer<typeof ThemeResolverInputSchema>;
```

**Output Schema**
```typescript
export const ThemeResolverOutputSchema = z.object({
  theme_name: z.string(),
  colors: z.object({
    primary: z.string(),
    secondary: z.string().optional(),
    tertiary: z.string().optional(),
    background: z.string(),
    text: z.string(),
    grid: z.string(),
    axis: z.string(),
  }),
  typography: z.object({
    fontSize: z.number(),
    fontFamily: z.string(),
    fontWeight: z.number().optional(),
  }),
  chart_specific: z.record(z.any()),
  template_additions: z.record(z.any()).optional(),
});

export type ThemeResolverOutput = z.infer<typeof ThemeResolverOutputSchema>;
```

### Agent 3: Chart Spec Builder

**Input Schema**
```typescript
export const ChartSpecBuilderInputSchema = z.object({
  chart_data: z.array(z.record(z.any())),
  data_schema: z.record(z.string()),
  chart_type: z.string(),
  demo_code: z.string(),
  theme_template: ThemeResolverOutputSchema,
  user_intent: z.string(),
});

export type ChartSpecBuilderInput = z.infer<typeof ChartSpecBuilderInputSchema>;
```

**Output Schema**
```typescript
export const ChartSpecBuilderOutputSchema = ObservablePlotSpecSchema;

export type ChartSpecBuilderOutput = z.infer<typeof ChartSpecBuilderOutputSchema>;
```

### Agent 4: Edit Controls Generator

**Input Schema**
```typescript
export const ControlsGeneratorInputSchema = z.object({
  chart_spec: ObservablePlotSpecSchema,
  chart_type: z.string(),
  theme: z.string().optional(),
});

export type ControlsGeneratorInput = z.infer<typeof ControlsGeneratorInputSchema>;
```

**Output Schema**
```typescript
export const ControlsGeneratorOutputSchema = z.object({
  controls: z.array(EditControlSchema),
  control_groups: z.array(z.object({
    name: z.string(),
    control_ids: z.array(z.string()),
  })),
});

export type ControlsGeneratorOutput = z.infer<typeof ControlsGeneratorOutputSchema>;
```

---

## API Request/Response Contracts

### POST /thread/execute

**Request**
```typescript
export const ThreadExecuteRequestSchema = z.object({
  session_id: z.string().uuid(),
  thread_id: z.string().uuid().optional(), // If not provided, create new thread
  message: z.string().min(1),
  badges: z.array(BadgeSchema),
});

export type ThreadExecuteRequest = z.infer<typeof ThreadExecuteRequestSchema>;
```

**Response**
```typescript
export const ThreadExecuteResponseSchema = z.object({
  thread_id: z.string().uuid(),
  chart_spec: ObservablePlotSpecSchema,
  data: z.array(z.record(z.any())),
  python_code: z.string(),
  summary: z.string().optional(),
  title: z.string(),
});

export type ThreadExecuteResponse = z.infer<typeof ThreadExecuteResponseSchema>;
```

### POST /thread/remix

**Request**
```typescript
export const ThreadRemixRequestSchema = z.object({
  session_id: z.string().uuid(),
  source_thread_id: z.string().uuid(),
  new_message: z.string().min(1),
  badges: z.array(BadgeSchema).optional(),
});

export type ThreadRemixRequest = z.infer<typeof ThreadRemixRequestSchema>;
```

**Response**
```typescript
export const ThreadRemixResponseSchema = ThreadExecuteResponseSchema.extend({
  source_thread_id: z.string().uuid(),
});

export type ThreadRemixResponse = z.infer<typeof ThreadRemixResponseSchema>;
```

### POST /thread/controls

**Request**
```typescript
export const ThreadControlsRequestSchema = z.object({
  thread_id: z.string().uuid(),
  chart_spec: ObservablePlotSpecSchema,
});

export type ThreadControlsRequest = z.infer<typeof ThreadControlsRequestSchema>;
```

**Response**
```typescript
export const ThreadControlsResponseSchema = ControlsGeneratorOutputSchema;

export type ThreadControlsResponse = z.infer<typeof ThreadControlsResponseSchema>;
```

### POST /thread/update-chart

**Request**
```typescript
export const ThreadUpdateChartRequestSchema = z.object({
  thread_id: z.string().uuid(),
  updated_chart_spec: ObservablePlotSpecSchema,
});

export type ThreadUpdateChartRequest = z.infer<typeof ThreadUpdateChartRequestSchema>;
```

**Response**
```typescript
export const ThreadUpdateChartResponseSchema = z.object({
  success: z.boolean(),
  updated_spec: ObservablePlotSpecSchema,
  updated_at: z.string().datetime(),
});

export type ThreadUpdateChartResponse = z.infer<typeof ThreadUpdateChartResponseSchema>;
```

### POST /upload

**Request** (multipart/form-data)
```typescript
export const UploadRequestSchema = z.object({
  session_id: z.string().uuid(),
  file: z.instanceof(File),
});

export type UploadRequest = z.infer<typeof UploadRequestSchema>;
```

**Response**
```typescript
export const UploadResponseSchema = z.object({
  file_id: z.string().uuid(),
  name: z.string(),
  path: z.string(),
  size: z.number(),
  uploaded_at: z.string().datetime(),
});

export type UploadResponse = z.infer<typeof UploadResponseSchema>;
```

### GET /notebook/export

**Query Parameters**
```typescript
export const NotebookExportQuerySchema = z.object({
  session_id: z.string().uuid(),
  format: z.enum(['ipynb', 'html']),
});

export type NotebookExportQuery = z.infer<typeof NotebookExportQuerySchema>;
```

**Response**: File download (application/octet-stream)

---

## Chart Data Contracts

### lineY - Time Series Line

```typescript
export const LineYDataContractSchema = z.object({
  required_columns: z.object({
    x: z.literal('temporal'),
    y: z.literal('quantitative'),
  }),
  optional_columns: z.object({
    stroke: z.literal('categorical'),
    strokeWidth: z.literal('quantitative'),
    strokeDasharray: z.literal('categorical'),
  }).partial(),
});

export const LineYDataSchema = z.array(z.object({
  x: z.string(), // ISO date format
  y: z.number(),
  stroke: z.string().optional(),
  strokeWidth: z.number().optional(),
  strokeDasharray: z.string().optional(),
}));
```

### barY - Vertical Bar

```typescript
export const BarYDataContractSchema = z.object({
  required_columns: z.object({
    x: z.literal('categorical'),
    y: z.literal('quantitative'),
  }),
  optional_columns: z.object({
    fill: z.literal('categorical'),
    sort: z.literal('quantitative'),
  }).partial(),
});

export const BarYDataSchema = z.array(z.object({
  x: z.string(),
  y: z.number(),
  fill: z.string().optional(),
  sort: z.number().optional(),
}));
```

### barX - Horizontal Bar

```typescript
export const BarXDataContractSchema = z.object({
  required_columns: z.object({
    y: z.literal('categorical'),
    x: z.literal('quantitative'),
  }),
  optional_columns: z.object({
    fill: z.literal('categorical'),
    sort: z.literal('quantitative'),
  }).partial(),
});

export const BarXDataSchema = z.array(z.object({
  y: z.string(),
  x: z.number(),
  fill: z.string().optional(),
  sort: z.number().optional(),
}));
```

### dot - Scatter Plot

```typescript
export const DotDataContractSchema = z.object({
  required_columns: z.object({
    x: z.literal('quantitative'),
    y: z.literal('quantitative'),
  }),
  optional_columns: z.object({
    fill: z.literal('categorical'),
    r: z.literal('quantitative'),
    opacity: z.literal('quantitative'),
  }).partial(),
});

export const DotDataSchema = z.array(z.object({
  x: z.number(),
  y: z.number(),
  fill: z.string().optional(),
  r: z.number().optional(),
  opacity: z.number().min(0).max(1).optional(),
}));
```

### areaY - Area Chart

```typescript
export const AreaYDataContractSchema = z.object({
  required_columns: z.object({
    x: z.literal('temporal'),
    y: z.literal('quantitative'),
  }),
  optional_columns: z.object({
    fill: z.literal('categorical'),
    z: z.literal('categorical'),
  }).partial(),
});

export const AreaYDataSchema = z.array(z.object({
  x: z.string(), // ISO date format
  y: z.number(),
  fill: z.string().optional(),
  z: z.string().optional(),
}));
```

### cell - Heatmap

```typescript
export const CellDataContractSchema = z.object({
  required_columns: z.object({
    x: z.literal('categorical'),
    y: z.literal('categorical'),
    fill: z.literal('quantitative'),
  }),
  optional_columns: z.object({
    stroke: z.literal('categorical'),
  }).partial(),
});

export const CellDataSchema = z.array(z.object({
  x: z.string(),
  y: z.string(),
  fill: z.number(),
  stroke: z.string().optional(),
}));
```

### boxY - Box Plot

```typescript
export const BoxYDataContractSchema = z.object({
  required_columns: z.object({
    x: z.literal('categorical'),
    y: z.literal('quantitative'),
  }),
  optional_columns: z.object({}).partial(),
});

export const BoxYDataSchema = z.array(z.object({
  x: z.string(),
  y: z.number(),
}));
```

### ruleY - Reference Line

```typescript
export const RuleYDataContractSchema = z.object({
  required_columns: z.object({
    y: z.literal('quantitative'),
  }),
  optional_columns: z.object({
    stroke: z.literal('categorical'),
  }).partial(),
});

export const RuleYDataSchema = z.array(z.object({
  y: z.number(),
  stroke: z.string().optional(),
}));
```

### text - Annotations

```typescript
export const TextDataContractSchema = z.object({
  required_columns: z.object({
    x: z.enum(['temporal', 'quantitative', 'categorical']),
    y: z.enum(['temporal', 'quantitative', 'categorical']),
    text: z.literal('string'),
  }),
  optional_columns: z.object({}).partial(),
});

export const TextDataSchema = z.array(z.object({
  x: z.union([z.string(), z.number()]),
  y: z.union([z.string(), z.number()]),
  text: z.string(),
}));
```

### frame - Borders

```typescript
export const FrameDataContractSchema = z.object({
  required_columns: z.object({}),
  optional_columns: z.object({}).partial(),
});

// Frame doesn't require data
export const FrameDataSchema = z.array(z.object({})).optional();
```

---

## Error Response Contract

```typescript
export const ErrorResponseSchema = z.object({
  error: z.boolean().default(true),
  error_type: z.enum([
    'validation_error',
    'execution_error',
    'agent_error',
    'system_error',
  ]),
  message: z.string(),
  details: z.record(z.any()).optional(),
  suggestions: z.array(z.string()).optional(),
  retry_after: z.number().optional(), // seconds
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;
```

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial data contracts specification
- All core schemas defined with Zod
- Agent input/output contracts
- API request/response contracts
- Chart data contracts for 10 chart types
