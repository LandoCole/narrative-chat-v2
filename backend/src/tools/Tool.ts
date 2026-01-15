/**
 * Base Tool Interface
 * All tools must implement this interface
 */

export interface ToolDefinition {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, any>;
    required?: string[];
  };
}

export interface ToolResult {
  success: boolean;
  data?: any;
  error?: string;
  artifacts?: Artifact[];
}

export interface Artifact {
  id: string;
  type: 'chart' | 'table' | 'insight' | 'code';
  title: string;
  content: any;
}

export interface ToolContext {
  thread_id: string;
  files: Map<string, string>; // file_id -> file_path
  artifacts: Artifact[];
}

export abstract class Tool {
  abstract name: string;
  abstract description: string;
  abstract definition: ToolDefinition;
  
  protected context?: ToolContext;
  
  setContext(context: ToolContext): void {
    this.context = context;
  }
  
  abstract execute(input: any): Promise<ToolResult>;
  
  /**
   * Validate input against schema
   */
  protected validateInput(input: any): boolean {
    // Basic validation - can be enhanced with ajv or zod
    const required = this.definition.input_schema.required || [];
    return required.every(key => key in input);
  }
}
