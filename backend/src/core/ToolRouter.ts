/**
 * Tool Router
 * Handles parallel tool execution with rate limiting and dependency management
 */

import { Tool, ToolResult, EnhancedToolContext } from './Tool.js';
import { ToolRegistry } from './ToolRegistry.js';

export interface ToolCall {
  id: string;
  name: string;
  input: any;
}

export interface RateLimitConfig {
  requests: number;
  windowMs: number;
}

interface RateLimitState {
  tokens: number;
  lastRefill: number;
}

export class RateLimiter {
  private limits: Map<string, RateLimitConfig> = new Map();
  private state: Map<string, RateLimitState> = new Map();

  setLimit(toolName: string, config: RateLimitConfig): void {
    this.limits.set(toolName, config);
    this.state.set(toolName, {
      tokens: config.requests,
      lastRefill: Date.now()
    });
  }

  async acquire(toolName: string): Promise<void> {
    const config = this.limits.get(toolName);
    if (!config) return; // No rate limit configured

    const state = this.state.get(toolName)!;
    const now = Date.now();
    const elapsed = now - state.lastRefill;

    // Refill tokens based on elapsed time
    if (elapsed >= config.windowMs) {
      state.tokens = config.requests;
      state.lastRefill = now;
    }

    // Wait if no tokens available
    if (state.tokens <= 0) {
      const waitTime = config.windowMs - elapsed;
      await new Promise(resolve => setTimeout(resolve, waitTime));
      state.tokens = config.requests;
      state.lastRefill = Date.now();
    }

    state.tokens--;
  }
}

interface ExecutionBatch {
  calls: ToolCall[];
  dependsOn: string[]; // IDs of tool calls this batch depends on
}

interface ExecutionPlan {
  batches: ExecutionBatch[];
}

export class ToolRouter {
  private rateLimiter: RateLimiter;

  constructor(
    private registry: ToolRegistry,
    rateLimiter?: RateLimiter
  ) {
    this.rateLimiter = rateLimiter || new RateLimiter();
    this.initializeRateLimits();
  }

  private initializeRateLimits(): void {
    for (const toolName of this.registry.getToolNames()) {
      const config = this.registry.getConfig(toolName);
      if (config?.rateLimit) {
        this.rateLimiter.setLimit(toolName, config.rateLimit);
      }
    }
  }

  /**
   * Execute multiple tool calls with parallel execution where possible
   */
  async executeTools(
    toolCalls: ToolCall[],
    context: EnhancedToolContext
  ): Promise<Map<string, ToolResult>> {
    const results = new Map<string, ToolResult>();

    if (toolCalls.length === 0) {
      return results;
    }

    // Build execution plan
    const plan = this.buildExecutionPlan(toolCalls);

    // Execute batches sequentially, tools within batch in parallel
    for (const batch of plan.batches) {
      const batchResults = await Promise.allSettled(
        batch.calls.map(call => this.executeSingleTool(call, context))
      );

      // Process results
      for (let i = 0; i < batch.calls.length; i++) {
        const call = batch.calls[i];
        const result = batchResults[i];

        if (result.status === 'fulfilled') {
          results.set(call.id, result.value);
        } else {
          results.set(call.id, {
            success: false,
            error: result.reason?.message || 'Tool execution failed'
          });
        }
      }
    }

    return results;
  }

  /**
   * Execute a single tool with full lifecycle
   */
  private async executeSingleTool(
    call: ToolCall,
    context: EnhancedToolContext
  ): Promise<ToolResult> {
    const tool = this.registry.get(call.name);

    if (!tool) {
      return {
        success: false,
        error: `Tool '${call.name}' not found`
      };
    }

    // Rate limiting
    await this.rateLimiter.acquire(call.name);

    // Set context
    tool.setContext(context);

    // Execute with full lifecycle
    return await tool.run(call.input);
  }

  /**
   * Build execution plan with dependency analysis
   * For now, we execute all tools in parallel (no inter-tool dependencies)
   * This can be enhanced to analyze data dependencies between tools
   */
  private buildExecutionPlan(toolCalls: ToolCall[]): ExecutionPlan {
    // Simple strategy: group all independent calls into one batch
    // Future enhancement: analyze input/output dependencies
    
    // For now, we can identify some obvious patterns:
    // - analyze_data should run before generate_chart if both are called
    // - create_slide should run before add_element
    
    const analyzeTools = toolCalls.filter(c => 
      c.name === 'analyze_data' || c.name === 'inspect_file'
    );
    const chartTools = toolCalls.filter(c => 
      c.name === 'generate_chart' || c.name === 'recommend_chart'
    );
    const slideTools = toolCalls.filter(c => 
      c.name === 'create_slide'
    );
    const elementTools = toolCalls.filter(c => 
      c.name === 'add_element' || c.name === 'position_elements'
    );
    const otherTools = toolCalls.filter(c => 
      !analyzeTools.includes(c) && 
      !chartTools.includes(c) && 
      !slideTools.includes(c) && 
      !elementTools.includes(c)
    );

    const batches: ExecutionBatch[] = [];

    // Batch 1: Analysis tools (run first)
    if (analyzeTools.length > 0) {
      batches.push({ calls: analyzeTools, dependsOn: [] });
    }

    // Batch 2: Chart generation (depends on analysis)
    if (chartTools.length > 0) {
      batches.push({ 
        calls: chartTools, 
        dependsOn: analyzeTools.map(t => t.id) 
      });
    }

    // Batch 3: Slide creation
    if (slideTools.length > 0) {
      batches.push({ 
        calls: slideTools, 
        dependsOn: chartTools.map(t => t.id) 
      });
    }

    // Batch 4: Element manipulation (depends on slides)
    if (elementTools.length > 0) {
      batches.push({ 
        calls: elementTools, 
        dependsOn: slideTools.map(t => t.id) 
      });
    }

    // Batch 5: Everything else (can run in parallel with appropriate batch)
    if (otherTools.length > 0) {
      batches.push({ calls: otherTools, dependsOn: [] });
    }

    // If no categorized tools, just run everything in parallel
    if (batches.length === 0) {
      batches.push({ calls: toolCalls, dependsOn: [] });
    }

    return { batches };
  }

  /**
   * Execute tools sequentially (fallback for simple cases)
   */
  async executeSequential(
    toolCalls: ToolCall[],
    context: EnhancedToolContext
  ): Promise<ToolResult[]> {
    const results: ToolResult[] = [];

    for (const call of toolCalls) {
      const result = await this.executeSingleTool(call, context);
      results.push(result);
    }

    return results;
  }
}
