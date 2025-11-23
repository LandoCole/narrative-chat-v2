// Core data types matching backend schemas

export interface Badge {
  id: string;
  type: 'chart_type' | 'theme' | 'option';
  label: string;
  value: string;
  prompt_injection: string;
  removable: boolean;
}

export interface Message {
  id: string;
  thread_id: string;
  role: 'user' | 'assistant';
  content: string;
  badges?: Badge[];
  timestamp: string;
}

export interface ObservablePlotSpec {
  mark: string;
  data?: Record<string, any>[];
  x?: string;
  y?: string;
  stroke?: string;
  fill?: string;
  r?: string;
  text?: string;
  title?: string;
  subtitle?: string;
  curve?: string;
  strokeWidth?: number;
  opacity?: number;
  tip?: boolean;
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
  style?: Record<string, any>;
  marks?: any[];
  color?: {
    legend?: boolean;
    label?: string;
  };
}

export interface EditControl {
  id: string;
  type: 'text' | 'color' | 'select' | 'number' | 'toggle';
  key: string;
  label: string;
  value: any;
  options?: Array<{
    value: string;
    label: string;
  }>;
  min?: number;
  max?: number;
  step?: number;
  placeholder?: string;
}

export interface ChartCard {
  id: string;
  thread_id: string;
  chart_spec: ObservablePlotSpec;
  data: Record<string, any>[];
  data_schema: Record<string, string>;
  edit_controls?: EditControl[];
  is_edit_drawer_open: boolean;
  controls_loaded: boolean;
  created_at: string;
  updated_at: string;
}

export interface Thread {
  id: string;
  spool_id: string;
  title: string;
  summary?: string;
  created_at: string;
  updated_at: string;
  is_minimized: boolean;
  cell_number: number;
  messages: Message[];
  chart_card: ChartCard | null;
  python_code?: string;
}

// API Request/Response types
export interface ThreadExecuteRequest {
  session_id: string;
  thread_id?: string;
  message: string;
  badges: Badge[];
}

export interface ThreadExecuteResponse {
  thread_id: string;
  chart_spec: ObservablePlotSpec;
  data: Record<string, any>[];
  python_code: string;
  summary?: string;
  title: string;
}

export interface ErrorResponse {
  error: boolean;
  error_type: string;
  message: string;
  details?: any;
  suggestions?: string[];
  retry_after?: number;
}
