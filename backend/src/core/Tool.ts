/**
 * Enhanced Tool Base Class
 * Provides lifecycle hooks, dependency injection, and standardized execution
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
  metadata?: Record<string, any>;
}

export interface Artifact {
  id: string;
  type: 'chart' | 'table' | 'insight' | 'code' | 'image' | 'text' | 'slide';
  title: string;
  content: any;
  metadata?: Record<string, any>;
}

export interface FileMetadata {
  id: string;
  filename: string;
  filepath: string;
  mimeType: string;
  size: number;
}

export interface MemorySnapshot {
  threadSummary?: string;
  recentArtifacts?: Artifact[];
  userPreferences?: Record<string, any>;
}

export interface EnhancedToolContext {
  thread_id: string;
  slide_id?: string;
  element_id?: string;
  files: Map<string, FileMetadata>;
  artifacts: Artifact[];
  memory: MemorySnapshot;
  execution_id: string;
}

export interface ToolDependencies {
  database?: any;
  fileLoader?: any;
  artifactManager?: any;
  memoryStore?: any;
  logger?: Console;
  [key: string]: any;
}

export interface PrepareResult {
  valid: boolean;
  transformedInput?: any;
  error?: string;
}

export interface Logger {
  log: (...args: any[]) => void;
  error: (...args: any[]) => void;
  warn: (...args: any[]) => void;
  info: (...args: any[]) => void;
}

/**
 * Abstract base class for all tools
 * Provides lifecycle hooks and standardized patterns
 */
export abstract class Tool {
  abstract name: string;
  abstract description: string;
  abstract definition: ToolDefinition;

  protected context?: EnhancedToolContext;
  protected logger: Logger;
  protected deps: ToolDependencies;

  constructor(deps: ToolDependencies = {}) {
    this.deps = deps;
    this.logger = deps.logger || console;
  }

  /**
   * Set execution context before running
   */
  setContext(context: EnhancedToolContext): void {
    this.context = context;
  }

  /**
   * Lifecycle hook: Prepare and validate input before execution
   * Override to add custom validation or input transformation
   */
  async prepare(input: any): Promise<PrepareResult> {
    // Default implementation: basic validation
    if (!this.validateInput(input)) {
      return {
        valid: false,
        error: `Invalid input for tool '${this.name}'`
      };
    }

    return {
      valid: true,
      transformedInput: input
    };
  }

  /**
   * Main execution method - must be implemented by subclasses
   */
  abstract execute(input: any): Promise<ToolResult>;

  /**
   * Lifecycle hook: Post-processing after execution
   * Override to add artifact persistence, logging, etc.
   */
  async afterExecute(result: ToolResult): Promise<ToolResult> {
    // Default implementation: log and persist artifacts
    if (result.success) {
      this.logger.log(`  ✅ Tool '${this.name}' completed successfully`);
    } else {
      this.logger.error(`  ❌ Tool '${this.name}' failed: ${result.error}`);
    }

    // Persist artifacts if artifact manager is available
    if (result.artifacts?.length && this.deps.artifactManager) {
      for (const artifact of result.artifacts) {
        await this.deps.artifactManager.save(artifact, this.context?.thread_id);
      }
    }

    return result;
  }

  /**
   * Lifecycle hook: Cleanup resources after execution
   * Override for tools that need resource cleanup
   */
  async cleanup(): Promise<void> {
    // Default: no cleanup needed
  }

  /**
   * Full execution pipeline with lifecycle hooks
   */
  async run(input: any): Promise<ToolResult> {
    try {
      // Prepare phase
      const prepareResult = await this.prepare(input);
      if (!prepareResult.valid) {
        return {
          success: false,
          error: prepareResult.error || 'Input validation failed'
        };
      }

      // Execute phase
      const result = await this.execute(prepareResult.transformedInput || input);

      // After-execute phase
      const finalResult = await this.afterExecute(result);

      return finalResult;
    } catch (error) {
      this.logger.error(`  ❌ Tool '${this.name}' threw error:`, error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    } finally {
      // Cleanup phase
      await this.cleanup();
    }
  }

  /**
   * Validate input against schema
   */
  protected validateInput(input: any): boolean {
    if (!input || typeof input !== 'object') {
      return false;
    }

    const required = this.definition.input_schema.required || [];
    return required.every(key => key in input && input[key] !== undefined);
  }

  /**
   * Helper: Get file path from context
   */
  protected getFilePath(fileId: string): string | undefined {
    const fileMetadata = this.context?.files?.get(fileId);
    return fileMetadata?.filepath;
  }

  /**
   * Helper: Generate unique artifact ID
   */
  protected generateArtifactId(): string {
    return `artifact_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}

/**
 * Legacy Tool adapter for backward compatibility
 * Wraps old-style tools to work with new system
 */
export abstract class LegacyToolAdapter extends Tool {
  protected legacyContext?: {
    thread_id: string;
    files: Map<string, string>;
    artifacts: Artifact[];
  };

  setLegacyContext(context: {
    thread_id: string;
    files: Map<string, string>;
    artifacts: Artifact[];
  }): void {
    this.legacyContext = context;
    
    // Convert to enhanced context
    const filesMap = new Map<string, FileMetadata>();
    for (const [id, filepath] of context.files) {
      filesMap.set(id, {
        id,
        filename: filepath.split('/').pop() || id,
        filepath,
        mimeType: 'text/csv',
        size: 0
      });
    }

    this.context = {
      thread_id: context.thread_id,
      files: filesMap,
      artifacts: context.artifacts,
      memory: {},
      execution_id: `exec_${Date.now()}`
    };
  }
}
