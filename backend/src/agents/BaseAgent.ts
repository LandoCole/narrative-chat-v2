/**
 * Base Agent Class
 * Abstract base for all specialized agents in the system
 */

import Anthropic from '@anthropic-ai/sdk';
import { Tool, ToolResult, EnhancedToolContext, Artifact } from '../core/Tool.js';
import { ToolRegistry } from '../core/ToolRegistry.js';
import { ToolRouter, ToolCall } from '../core/ToolRouter.js';
import { MemoryStore } from '../core/MemoryStore.js';

export interface AgentTask {
  id: string;
  type: string;
  description: string;
  input: any;
  context: EnhancedToolContext;
  parent_task_id?: string;
}

export interface AgentResult {
  task_id: string;
  success: boolean;
  message: string;
  data?: any;
  artifacts?: Artifact[];
  tool_calls?: any[];
  error?: string;
}

export interface AgentConfig {
  model?: string;
  maxIterations?: number;
  temperature?: number;
}

export abstract class BaseAgent {
  protected client: Anthropic;
  protected tools: Tool[] = [];
  protected toolRouter: ToolRouter;
  protected maxIterations: number;
  protected model: string;
  protected temperature: number;

  abstract name: string;
  abstract systemPrompt: string;
  abstract capabilities: string[];

  constructor(
    protected registry: ToolRegistry,
    protected memoryStore: MemoryStore,
    config: AgentConfig = {}
  ) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable is required');
    }

    this.client = new Anthropic({ apiKey });
    this.toolRouter = new ToolRouter(registry);
    this.maxIterations = config.maxIterations || 5;
    this.model = config.model || 'claude-sonnet-4-20250514';
    this.temperature = config.temperature || 0.7;
  }

  /**
   * Initialize tools - must be called after construction
   */
  protected initializeTools(): void {
    this.tools = this.registry.getToolsForAgent(this.name);
  }

  /**
   * Run the agent on a task
   */
  async run(task: AgentTask): Promise<AgentResult> {
    console.log(`\n🤖 ${this.name} Agent processing task: ${task.type}`);

    const messages: any[] = [
      { role: 'user', content: this.buildTaskPrompt(task) }
    ];

    let iterations = 0;
    const allToolCalls: any[] = [];
    const allArtifacts: Artifact[] = [];

    while (iterations < this.maxIterations) {
      iterations++;
      console.log(`  Iteration ${iterations}/${this.maxIterations}`);

      try {
        const response = await this.client.messages.create({
          model: this.model,
          max_tokens: 4096,
          system: this.systemPrompt,
          tools: this.tools.map(t => t.definition),
          messages: messages
        });

        console.log(`  Stop reason: ${response.stop_reason}`);

        // Extract text content
        const textContent = response.content
          .filter((block: any) => block.type === 'text')
          .map((block: any) => block.text)
          .join('\n');

        // Check if agent is done
        if (response.stop_reason === 'end_turn') {
          return {
            task_id: task.id,
            success: true,
            message: textContent,
            tool_calls: allToolCalls,
            artifacts: allArtifacts
          };
        }

        // Execute tool calls
        if (response.stop_reason === 'tool_use') {
          const toolUseBlocks = response.content.filter(
            (block: any) => block.type === 'tool_use'
          );

          console.log(`  Executing ${toolUseBlocks.length} tool(s)...`);

          // Add assistant message with tool use
          messages.push({
            role: 'assistant',
            content: response.content
          });

          // Build tool calls for router
          const toolCalls: ToolCall[] = toolUseBlocks.map((block: any) => ({
            id: block.id,
            name: block.name,
            input: block.input
          }));

          // Execute tools (potentially in parallel)
          const results = await this.toolRouter.executeTools(toolCalls, task.context);

          // Process results
          const toolResults = [];
          for (const block of toolUseBlocks) {
            const result = results.get(block.id);
            
            if (result) {
              console.log(`    🔧 ${block.name}: ${result.success ? '✅' : '❌'}`);
              
              allToolCalls.push({
                tool: block.name,
                input: block.input,
                output: result.data,
                success: result.success
              });

              if (result.artifacts) {
                allArtifacts.push(...result.artifacts);
              }

              toolResults.push({
                type: 'tool_result',
                tool_use_id: block.id,
                content: JSON.stringify(result.success ? result.data : { error: result.error }),
                is_error: !result.success
              });
            } else {
              toolResults.push({
                type: 'tool_result',
                tool_use_id: block.id,
                content: JSON.stringify({ error: 'Tool execution failed' }),
                is_error: true
              });
            }
          }

          // Add tool results to conversation
          messages.push({
            role: 'user',
            content: toolResults
          });

          continue;
        }

        // Unexpected stop reason
        console.warn(`  ⚠️ Unexpected stop reason: ${response.stop_reason}`);
        return {
          task_id: task.id,
          success: false,
          message: textContent || 'Unexpected agent state',
          tool_calls: allToolCalls,
          artifacts: allArtifacts,
          error: `Unexpected stop reason: ${response.stop_reason}`
        };

      } catch (error) {
        console.error(`  ❌ Error in ${this.name} agent:`, error);
        return {
          task_id: task.id,
          success: false,
          message: '',
          error: error instanceof Error ? error.message : 'Unknown error'
        };
      }
    }

    // Max iterations reached
    console.warn(`  ⚠️ Max iterations reached for ${this.name} agent`);
    return {
      task_id: task.id,
      success: false,
      message: 'Maximum iterations reached',
      tool_calls: allToolCalls,
      artifacts: allArtifacts,
      error: 'Max iterations exceeded'
    };
  }

  /**
   * Build the task prompt for the agent
   */
  protected buildTaskPrompt(task: AgentTask): string {
    let prompt = `Task: ${task.description}\n\n`;

    if (task.input) {
      prompt += `Input:\n${JSON.stringify(task.input, null, 2)}\n\n`;
    }

    // Add memory context if available
    if (task.context.memory?.threadSummary) {
      prompt += `Context: ${task.context.memory.threadSummary}\n\n`;
    }

    return prompt;
  }

  /**
   * Get agent's available tools
   */
  getTools(): Tool[] {
    return this.tools;
  }

  /**
   * Get tool definitions for Claude API
   */
  getToolDefinitions(): any[] {
    return this.tools.map(t => t.definition);
  }
}
