/**
 * Orchestrator Agent
 * High-level agent that coordinates sub-agents and manages task planning
 */

import Anthropic from '@anthropic-ai/sdk';
import { BaseAgent, AgentTask, AgentResult, AgentConfig } from './BaseAgent.js';
import { DataAgent } from './DataAgent.js';
import { VizAgent } from './VizAgent.js';
import { SlideAgent } from './SlideAgent.js';
import { ToolRegistry } from '../core/ToolRegistry.js';
import { MemoryStore } from '../core/MemoryStore.js';
import { EnhancedToolContext, Artifact, FileMetadata } from '../core/Tool.js';

interface TaskPlan {
  tasks: PlannedTask[];
  reasoning: string;
}

interface PlannedTask {
  id: string;
  agent: string;
  type: string;
  description: string;
  input: any;
  depends_on: string[];
}

interface ConversationContext {
  thread_id: string;
  history: Array<{ role: 'user' | 'assistant'; content: string | any[] }>;
  artifacts: Artifact[];
  files: Map<string, string>;
}

export interface OrchestratorResponse {
  message: string;
  thinking?: string;
  tool_calls?: any[];
  artifacts?: Artifact[];
  done: boolean;
}

export class OrchestratorAgent {
  private client: Anthropic;
  private subAgents: Map<string, BaseAgent>;
  private model: string;
  private maxIterations: number;

  constructor(
    private registry: ToolRegistry,
    private memoryStore: MemoryStore,
    config: AgentConfig = {}
  ) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable is required');
    }

    this.client = new Anthropic({ apiKey });
    this.model = config.model || 'claude-sonnet-4-20250514';
    this.maxIterations = config.maxIterations || 10;

    // Initialize sub-agents
    this.subAgents = new Map([
      ['data', new DataAgent(registry, memoryStore, config)],
      ['viz', new VizAgent(registry, memoryStore, config)],
      ['slide', new SlideAgent(registry, memoryStore, config)],
    ]);

    console.log(`✅ Orchestrator Agent initialized with ${this.subAgents.size} sub-agents`);
  }

  /**
   * Main chat interface - processes user messages and coordinates agents
   */
  async chat(
    userMessage: string,
    context: ConversationContext
  ): Promise<OrchestratorResponse> {
    console.log('\n🎯 Orchestrator processing message...');

    // Build enhanced context
    const enhancedContext = this.buildEnhancedContext(context);

    // For simple requests, use direct tool execution
    // For complex requests, use task planning and sub-agent delegation
    const complexity = this.assessComplexity(userMessage, context);

    if (complexity === 'simple') {
      return await this.handleSimpleRequest(userMessage, context, enhancedContext);
    } else {
      return await this.handleComplexRequest(userMessage, context, enhancedContext);
    }
  }

  /**
   * Handle simple requests directly with tools
   */
  private async handleSimpleRequest(
    userMessage: string,
    context: ConversationContext,
    enhancedContext: EnhancedToolContext
  ): Promise<OrchestratorResponse> {
    console.log('  Mode: Simple (direct tool execution)');

    // Enhance message with file context
    let enhancedMessage = userMessage;
    if (context.files.size > 0) {
      const fileIds = Array.from(context.files.keys());
      enhancedMessage = `${userMessage}\n\n[System: User has uploaded ${fileIds.length} file(s) with IDs: ${fileIds.join(', ')}. Use analyze_data tool with these file IDs to examine the data.]`;
    }

    const messages: any[] = [
      ...context.history,
      { role: 'user', content: enhancedMessage }
    ];

    // Get all tools from orchestrator-accessible agents
    const allTools = this.getAllTools();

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
          system: this.getSystemPrompt(),
          tools: allTools,
          messages: messages
        });

        console.log(`  Stop reason: ${response.stop_reason}`);

        // Extract text content
        const textContent = response.content
          .filter((block: any) => block.type === 'text')
          .map((block: any) => block.text)
          .join('\n');

        // Check if done
        if (response.stop_reason === 'end_turn') {
          return {
            message: textContent,
            tool_calls: allToolCalls,
            artifacts: allArtifacts,
            done: true
          };
        }

        // Execute tool calls
        if (response.stop_reason === 'tool_use') {
          const toolUseBlocks = response.content.filter(
            (block: any) => block.type === 'tool_use'
          );

          console.log(`  Executing ${toolUseBlocks.length} tool(s)...`);

          messages.push({
            role: 'assistant',
            content: response.content
          });

          const toolResults = [];

          for (const toolBlock of toolUseBlocks) {
            const block = toolBlock as any;
            console.log(`    🔧 ${block.name}(${JSON.stringify(block.input).substring(0, 100)}...)`);

            const tool = this.findTool(block.name);

            if (!tool) {
              toolResults.push({
                type: 'tool_result',
                tool_use_id: block.id,
                content: JSON.stringify({ success: false, error: `Tool ${block.name} not found` }),
                is_error: true
              });
              continue;
            }

            // Set context and execute
            tool.setContext(enhancedContext);
            const result = await tool.run(block.input);

            if (result.success) {
              console.log(`    ✅ Success`);
            } else {
              console.log(`    ❌ Error: ${result.error}`);
            }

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
          }

          messages.push({
            role: 'user',
            content: toolResults
          });

          continue;
        }

        // Unexpected stop reason
        return {
          message: textContent || 'Unexpected state',
          tool_calls: allToolCalls,
          artifacts: allArtifacts,
          done: true
        };

      } catch (error) {
        console.error('  ❌ Error in orchestrator:', error);
        throw error;
      }
    }

    return {
      message: 'Maximum iterations reached. Please try a simpler request.',
      tool_calls: allToolCalls,
      artifacts: allArtifacts,
      done: true
    };
  }

  /**
   * Handle complex requests with task planning and sub-agent delegation
   */
  private async handleComplexRequest(
    userMessage: string,
    context: ConversationContext,
    enhancedContext: EnhancedToolContext
  ): Promise<OrchestratorResponse> {
    console.log('  Mode: Complex (task planning + delegation)');

    // Step 1: Create task plan
    const plan = await this.createTaskPlan(userMessage, context);
    console.log(`  Created plan with ${plan.tasks.length} tasks`);

    // Step 2: Execute tasks in dependency order
    const results = await this.executePlan(plan, enhancedContext);

    // Step 3: Aggregate results
    return this.aggregateResults(results, plan);
  }

  /**
   * Create a task plan by analyzing the user request
   */
  private async createTaskPlan(
    userMessage: string,
    context: ConversationContext
  ): Promise<TaskPlan> {
    const planningPrompt = `Analyze this user request and create a task plan.

User request: "${userMessage}"

Available agents:
- data: Analyzes data files, computes statistics, identifies patterns
- viz: Creates charts and visualizations
- slide: Creates slides, adds elements, manages layouts

Available files: ${Array.from(context.files.keys()).join(', ') || 'None'}

Create a JSON task plan with this structure:
{
  "reasoning": "Brief explanation of the plan",
  "tasks": [
    {
      "id": "task_1",
      "agent": "data|viz|slide",
      "type": "task type",
      "description": "what this task does",
      "input": { ... task-specific input ... },
      "depends_on": ["task_id", ...]
    }
  ]
}

Keep the plan minimal - only include necessary tasks.`;

    try {
      const response = await this.client.messages.create({
        model: this.model,
        max_tokens: 2048,
        messages: [{ role: 'user', content: planningPrompt }]
      });

      const text = response.content
        .filter((block: any) => block.type === 'text')
        .map((block: any) => block.text)
        .join('');

      // Extract JSON from response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
    } catch (error) {
      console.error('  Error creating plan:', error);
    }

    // Fallback: single task
    return {
      reasoning: 'Direct execution',
      tasks: [{
        id: 'task_1',
        agent: 'data',
        type: 'analyze',
        description: userMessage,
        input: { message: userMessage },
        depends_on: []
      }]
    };
  }

  /**
   * Execute a task plan
   */
  private async executePlan(
    plan: TaskPlan,
    context: EnhancedToolContext
  ): Promise<Map<string, AgentResult>> {
    const results = new Map<string, AgentResult>();
    const completed = new Set<string>();

    // Sort tasks by dependencies
    const sortedTasks = this.topologicalSort(plan.tasks);

    for (const task of sortedTasks) {
      // Wait for dependencies
      const depsReady = task.depends_on.every(dep => completed.has(dep));
      if (!depsReady) {
        console.warn(`  Skipping task ${task.id} - dependencies not met`);
        continue;
      }

      // Get agent
      const agent = this.subAgents.get(task.agent);
      if (!agent) {
        console.warn(`  Agent ${task.agent} not found for task ${task.id}`);
        continue;
      }

      // Build agent task
      const agentTask: AgentTask = {
        id: task.id,
        type: task.type,
        description: task.description,
        input: task.input,
        context: context
      };

      // Execute
      console.log(`  Executing task ${task.id} with ${task.agent} agent`);
      const result = await agent.run(agentTask);
      results.set(task.id, result);
      completed.add(task.id);
    }

    return results;
  }

  /**
   * Aggregate results from multiple tasks
   */
  private aggregateResults(
    results: Map<string, AgentResult>,
    plan: TaskPlan
  ): OrchestratorResponse {
    const allArtifacts: Artifact[] = [];
    const allToolCalls: any[] = [];
    const messages: string[] = [];

    for (const [taskId, result] of results) {
      if (result.artifacts) {
        allArtifacts.push(...result.artifacts);
      }
      if (result.tool_calls) {
        allToolCalls.push(...result.tool_calls);
      }
      if (result.message) {
        messages.push(result.message);
      }
    }

    return {
      message: messages.join('\n\n'),
      thinking: plan.reasoning,
      tool_calls: allToolCalls,
      artifacts: allArtifacts,
      done: true
    };
  }

  /**
   * Assess request complexity
   */
  private assessComplexity(
    message: string,
    context: ConversationContext
  ): 'simple' | 'complex' {
    // Simple heuristics for now
    const complexKeywords = [
      'create a presentation',
      'build a dashboard',
      'multiple charts',
      'several slides',
      'compare and',
      'analyze and visualize'
    ];

    const lowerMessage = message.toLowerCase();
    const isComplex = complexKeywords.some(kw => lowerMessage.includes(kw));

    return isComplex ? 'complex' : 'simple';
  }

  /**
   * Build enhanced context from conversation context
   */
  private buildEnhancedContext(context: ConversationContext): EnhancedToolContext {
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

    return {
      thread_id: context.thread_id,
      files: filesMap,
      artifacts: context.artifacts,
      memory: {},
      execution_id: `exec_${Date.now()}`
    };
  }

  /**
   * Get system prompt for orchestrator
   */
  private getSystemPrompt(): string {
    return `You are a data analysis and visualization assistant helping users analyze data, create charts, and build presentations.

Your capabilities:
- Analyze data files (CSV) to understand structure and patterns
- Generate charts and visualizations (bar, line, scatter, area, pie)
- Create slides for presentations and dashboards
- Add elements to slides (charts, text, images)

Workflow:
1. When a user uploads a file, use analyze_data to understand it first
2. Summarize key findings in plain language
3. Suggest appropriate visualizations based on the data
4. Create charts when requested
5. Help organize content into slides

Best practices:
- Always analyze data before making suggestions
- Explain technical concepts in simple terms
- Be proactive in suggesting next steps
- Ask for clarification when ambiguous

Be conversational, helpful, and insightful.`;
  }

  /**
   * Get all tools accessible to orchestrator
   */
  private getAllTools(): any[] {
    const tools: any[] = [];
    const seen = new Set<string>();

    // Get tools from all sub-agents
    for (const agent of this.subAgents.values()) {
      for (const tool of agent.getTools()) {
        if (!seen.has(tool.name)) {
          tools.push(tool.definition);
          seen.add(tool.name);
        }
      }
    }

    // Also get orchestrator-specific tools
    const orchestratorTools = this.registry.getToolsForAgent('orchestrator');
    for (const tool of orchestratorTools) {
      if (!seen.has(tool.name)) {
        tools.push(tool.definition);
        seen.add(tool.name);
      }
    }

    return tools;
  }

  /**
   * Find a tool by name across all agents
   */
  private findTool(name: string): any {
    // Check sub-agents
    for (const agent of this.subAgents.values()) {
      const tool = agent.getTools().find(t => t.name === name);
      if (tool) return tool;
    }

    // Check orchestrator tools
    return this.registry.get(name);
  }

  /**
   * Topological sort for task dependencies
   */
  private topologicalSort(tasks: PlannedTask[]): PlannedTask[] {
    const taskMap = new Map(tasks.map(t => [t.id, t]));
    const visited = new Set<string>();
    const result: PlannedTask[] = [];

    const visit = (taskId: string) => {
      if (visited.has(taskId)) return;
      visited.add(taskId);

      const task = taskMap.get(taskId);
      if (!task) return;

      for (const dep of task.depends_on) {
        visit(dep);
      }

      result.push(task);
    };

    for (const task of tasks) {
      visit(task.id);
    }

    return result;
  }

  /**
   * Get available tools list
   */
  getTools(): string[] {
    return this.getAllTools().map((t: any) => t.name);
  }
}

export default OrchestratorAgent;
