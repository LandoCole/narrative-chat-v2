import Anthropic from '@anthropic-ai/sdk';
import { Tool, ToolResult, Artifact } from '../tools/Tool.js';
import { AnalyzeDataTool } from '../tools/analyzeDataTool.js';
import { GenerateChartTool } from '../tools/generateChartTool.js';

const SYSTEM_PROMPT = `You are a data analysis assistant helping users analyze data and create visualizations.

Your capabilities:
- Analyze data files (CSV)
- Transform and clean data  
- Generate charts and visualizations
- Perform statistical analysis
- Create tables and reports
- Provide insights and recommendations

Your workflow:
1. When a user uploads a file, use analyze_data to understand it first
2. Summarize key findings in plain language
3. Suggest appropriate visualizations based on the data
4. Ask clarifying questions if needed
5. Use tools iteratively to accomplish complex tasks
6. Explain your reasoning clearly

Available tools:
- analyze_data: Understand data structure, statistics, and patterns
- generate_chart: Create visualizations (bar, line, scatter, area, pie charts)

Best practices:
- Always analyze data before making suggestions
- Explain technical concepts in simple terms
- Provide actionable insights
- Ask for clarification when ambiguous
- Be proactive in suggesting next steps

When the user uploads a file:
1. Use analyze_data to examine it
2. Summarize: row count, columns, data types
3. Highlight interesting patterns or anomalies
4. Suggest 2-3 relevant visualizations
5. Ask what they'd like to explore

Be conversational, helpful, and insightful.`;

export interface Message {
  role: 'user' | 'assistant';
  content: string | any[];
}

export interface ConversationContext {
  thread_id: string;
  history: Message[];
  artifacts: Artifact[];
  files: Map<string, string>; // file_id -> file_path
}

export interface AgentResponse {
  message: string;
  thinking?: string;
  tool_calls?: any[];
  artifacts?: Artifact[];
  done: boolean;
}

export class MasterAgent {
  private client: Anthropic;
  private tools: Tool[];
  private maxIterations = 10;
  
  constructor() {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error('ANTHROPIC_API_KEY environment variable is required');
    }
    
    this.client = new Anthropic({ apiKey });
    
    // Register tools
    this.tools = [
      new AnalyzeDataTool(),
      new GenerateChartTool(),
    ];
    
    console.log(`✅ Master Agent initialized with ${this.tools.length} tools`);
  }
  
  async chat(
    userMessage: string,
    context: ConversationContext
  ): Promise<AgentResponse> {
    console.log('\n🤖 Master Agent processing message...');
    
    // Add file context to user message if files are uploaded
    let enhancedMessage = userMessage;
    if (context.files.size > 0) {
      const fileIds = Array.from(context.files.keys());
      enhancedMessage = `${userMessage}\n\n[System: User has uploaded ${fileIds.length} file(s) with IDs: ${fileIds.join(', ')}. Use analyze_data tool with these file IDs to examine the data.]`;
      console.log(`📁 ${fileIds.length} file(s) available:`, fileIds);
    }
    
    const messages: Message[] = [
      ...context.history,
      { role: 'user', content: enhancedMessage }
    ];
    
    let iterations = 0;
    const allToolCalls: any[] = [];
    const allArtifacts: Artifact[] = [];
    
    while (iterations < this.maxIterations) {
      console.log(`  Iteration ${iterations + 1}/${this.maxIterations}`);
      
      try {
        const response = await this.client.messages.create({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 4096,
          system: SYSTEM_PROMPT,
          tools: this.tools.map(t => t.definition),
          messages: messages as any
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
          
          // Add assistant message with tool use
          messages.push({
            role: 'assistant',
            content: response.content
          });
          
          // Execute tools and collect results
          const toolResults = [];
          
          for (const toolBlock of toolUseBlocks) {
            console.log(`    🔧 ${toolBlock.name}(${JSON.stringify(toolBlock.input).substring(0, 100)}...)`);
            
            const tool = this.tools.find(t => t.name === toolBlock.name);
            
            if (!tool) {
              toolResults.push({
                type: 'tool_result',
                tool_use_id: toolBlock.id,
                content: JSON.stringify({
                  success: false,
                  error: `Tool ${toolBlock.name} not found`
                })
              });
              continue;
            }
            
            // Set context on tool before executing
            tool.setContext({
              thread_id: context.thread_id,
              files: context.files,
              artifacts: allArtifacts
            });
            
            const result = await tool.execute(toolBlock.input);
            
            if (result.success) {
              console.log(`    ✅ Success`);
            } else {
              console.log(`    ❌ Error: ${result.error}`);
            }
            
            // Track tool calls
            allToolCalls.push({
              tool: toolBlock.name,
              input: toolBlock.input,
              output: result.data,
              success: result.success
            });
            
            // Collect artifacts
            if (result.artifacts) {
              allArtifacts.push(...result.artifacts);
            }
            
            toolResults.push({
              type: 'tool_result',
              tool_use_id: toolBlock.id,
              content: JSON.stringify(result.success ? result.data : { error: result.error }),
              is_error: !result.success
            });
          }
          
          // Add tool results to conversation
          messages.push({
            role: 'user',
            content: toolResults
          });
          
          iterations++;
          continue;
        }
        
        // Unexpected stop reason
        console.warn(`  ⚠️  Unexpected stop reason: ${response.stop_reason}`);
        return {
          message: textContent || 'I encountered an unexpected issue.',
          tool_calls: allToolCalls,
          artifacts: allArtifacts,
          done: true
        };
        
      } catch (error) {
        console.error('  ❌ Error in agent loop:', error);
        throw error;
      }
    }
    
    // Max iterations reached
    console.warn('  ⚠️  Max iterations reached');
    return {
      message: 'I need more time to process this request. Please try breaking it into smaller steps.',
      tool_calls: allToolCalls,
      artifacts: allArtifacts,
      done: true
    };
  }
  
  /**
   * Get list of available tools
   */
  getTools(): string[] {
    return this.tools.map(t => t.name);
  }
}
