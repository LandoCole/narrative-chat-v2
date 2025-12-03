import { z } from 'zod';

// ============================================================================
// Core Data Structures
// ============================================================================

export const BadgeSchema = z.object({
  id: z.string(),
  type: z.enum(['chart_type', 'theme', 'option']),
  label: z.string(),
  value: z.string(),
  prompt_injection: z.string(),
  removable: z.boolean().default(true),
});

export type Badge = z.infer<typeof BadgeSchema>;

export const MessageSchema = z.object({
  id: z.string(),
  thread_id: z.string(),
  role: z.enum(['user', 'assistant']),
  content: z.string(),
  badges: z.array(BadgeSchema).optional(),
  timestamp: z.string(),
});

export type Message = z.infer<typeof MessageSchema>;

export const ObservablePlotSpecSchema = z.object({
  mark: z.string(),
  data: z.array(z.record(z.string(), z.any())).optional(),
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
  style: z.record(z.string(), z.any()).optional(),
  marks: z.array(z.any()).optional(),
  color: z.object({
    legend: z.boolean().optional(),
    label: z.string().optional(),
  }).optional(),
});

export type ObservablePlotSpec = z.infer<typeof ObservablePlotSpecSchema>;

export const EditControlSchema = z.object({
  id: z.string(),
  type: z.enum(['text', 'color', 'select', 'number', 'toggle']),
  key: z.string(),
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

export const ChartCardSchema = z.object({
  id: z.string(),
  thread_id: z.string(),
  chart_spec: ObservablePlotSpecSchema,
  data: z.array(z.record(z.string(), z.any())),
  data_schema: z.record(z.string(), z.string()),
  edit_controls: z.array(EditControlSchema).optional(),
  is_edit_drawer_open: z.boolean().default(false),
  controls_loaded: z.boolean().default(false),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export type ChartCard = z.infer<typeof ChartCardSchema>;

export const ThreadSchema = z.object({
  id: z.string(),
  spool_id: z.string(),
  title: z.string().min(1).max(200),
  summary: z.string().max(500).optional(),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
  is_minimized: z.boolean().default(false),
  cell_number: z.number().int().positive(),
  messages: z.array(MessageSchema),
  chart_card: ChartCardSchema.nullable(),
  python_code: z.string().optional(),
});

export type Thread = z.infer<typeof ThreadSchema>;

// ============================================================================
// Agent Input/Output Contracts
// ============================================================================

// Agent 1: Intent Parser
export const IntentParserInputSchema = z.object({
  user_message: z.string().min(1),
  badges: z.array(BadgeSchema),
});

export type IntentParserInput = z.infer<typeof IntentParserInputSchema>;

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

// Chart Type Resolver Tool
export const ChartTypeResolverInputSchema = z.object({
  data_intent: z.string(),
  chart_type_hint: z.string().optional(),
  x_axis_intent: z.string().optional(),
  y_axis_intent: z.string().optional(),
});

export type ChartTypeResolverInput = z.infer<typeof ChartTypeResolverInputSchema>;

export const DataContractSchema = z.object({
  required_columns: z.record(z.string(), z.enum(['temporal', 'quantitative', 'categorical', 'ordinal', 'nominal'])),
  optional_columns: z.record(z.string(), z.enum(['temporal', 'quantitative', 'categorical', 'ordinal', 'nominal'])).optional(),
  column_descriptions: z.record(z.string(), z.string()),
});

export type DataContract = z.infer<typeof DataContractSchema>;

export const ChartTypeResolverOutputSchema = z.object({
  chart_type: z.string(),
  chart_name: z.string(),
  data_contract: DataContractSchema,
  example_data: z.array(z.record(z.string(), z.any())),
  demo_code: z.string(),
});

export type ChartTypeResolverOutput = z.infer<typeof ChartTypeResolverOutputSchema>;

// Theme Resolver
export const ThemeResolverOutputSchema = z.object({
  theme_name: z.string(),
  colors: z.object({
    primary: z.string(),
    secondary: z.string(),
    background: z.string(),
    text: z.string(),
    grid: z.string(),
    accent: z.string(),
  }),
  typography: z.object({
    fontSize: z.number(),
    fontFamily: z.string(),
    fontWeight: z.number(),
  }),
  chart_specific: z.object({
    strokeWidth: z.number(),
    opacity: z.number(),
    curve: z.string(),
  }),
  color_scales: z.object({
    categorical: z.array(z.string()),
    sequential: z.array(z.string()),
    diverging: z.array(z.string()),
  }),
});

export type ThemeResolverOutput = z.infer<typeof ThemeResolverOutputSchema>;

// ============================================================================
// API Request/Response Schemas
// ============================================================================

export const ThreadExecuteRequestSchema = z.object({
  session_id: z.string(),
  thread_id: z.string().optional(),
  message: z.string(),
  badges: z.array(BadgeSchema),
});

export type ThreadExecuteRequest = z.infer<typeof ThreadExecuteRequestSchema>;

export const ThreadExecuteResponseSchema = z.object({
  thread_id: z.string(),
  chart_spec: ObservablePlotSpecSchema,
  data: z.array(z.record(z.string(), z.any())),
  python_code: z.string(),
  summary: z.string().optional(),
  title: z.string(),
});

export type ThreadExecuteResponse = z.infer<typeof ThreadExecuteResponseSchema>;

export const ErrorResponseSchema = z.object({
  error: z.boolean(),
  error_type: z.string(),
  message: z.string(),
  details: z.any().optional(),
  suggestions: z.array(z.string()).optional(),
  retry_after: z.number().optional(),
});

export type ErrorResponse = z.infer<typeof ErrorResponseSchema>;

// ============================================================================
// Phase 2: Data Pipeline Schemas
// ============================================================================

// File Upload
export const UploadedFileSchema = z.object({
  file_id: z.string(),
  original_name: z.string(),
  file_path: z.string(),
  size: z.number(),
  mime_type: z.string(),
  uploaded_at: z.string(),
});

export type UploadedFile = z.infer<typeof UploadedFileSchema>;

// File Inspection Result
export const FileInspectionResultSchema = z.object({
  file_id: z.string(),
  file_path: z.string(),
  row_count: z.number(),
  column_names: z.array(z.string()),
  column_types: z.record(z.string(), z.string()),
  sample_rows: z.array(z.record(z.string(), z.any())),
  has_header: z.boolean(),
  delimiter: z.string(),
});

export type FileInspectionResult = z.infer<typeof FileInspectionResultSchema>;

// Agent 2: Data Transformer Input
export const DataTransformerInputSchema = z.object({
  data_intent: z.string(),
  data_contract: DataContractSchema,
  available_files: z.record(z.string(), z.string()), // file_id -> file_path
  file_metadata: z.record(z.string(), FileInspectionResultSchema), // file_id -> metadata
  example_data: z.array(z.record(z.string(), z.any())),
});

export type DataTransformerInput = z.infer<typeof DataTransformerInputSchema>;

// Agent 2: Data Transformer Output (Python code)
export const DataTransformerOutputSchema = z.object({
  python_code: z.string(),
  estimated_rows: z.number().optional(),
});

export type DataTransformerOutput = z.infer<typeof DataTransformerOutputSchema>;

// Jupyter Execution Result
export const JupyterExecutionResultSchema = z.object({
  success: z.boolean(),
  output: z.string().optional(),
  error: z.object({
    ename: z.string(),
    evalue: z.string(),
    traceback: z.array(z.string()),
  }).optional(),
  execution_time: z.number(),
});

export type JupyterExecutionResult = z.infer<typeof JupyterExecutionResultSchema>;

// Data Validation Result
export const ValidationResultSchema = z.object({
  valid: z.boolean(),
  errors: z.array(z.string()),
  warnings: z.array(z.string()),
  data_summary: z.object({
    row_count: z.number(),
    column_count: z.number(),
    x_range: z.tuple([z.any(), z.any()]).optional(),
    y_range: z.tuple([z.any(), z.any()]).optional(),
  }),
});

export type ValidationResult = z.infer<typeof ValidationResultSchema>;
