/**
 * Data Agent
 * Specialized agent for data analysis and transformation tasks
 */

import { BaseAgent, AgentConfig } from './BaseAgent.js';
import { ToolRegistry } from '../core/ToolRegistry.js';
import { MemoryStore } from '../core/MemoryStore.js';

export class DataAgent extends BaseAgent {
  name = 'data';
  
  systemPrompt = `You are a data analysis specialist. Your role is to:
- Analyze data files to understand their structure and content
- Identify patterns, trends, and anomalies in data
- Suggest appropriate visualizations based on data characteristics
- Provide statistical summaries and insights
- Help users understand their data

When analyzing data:
1. First examine the file structure (columns, types, row count)
2. Compute relevant statistics for numeric columns
3. Identify categorical columns and their unique values
4. Look for patterns like time series, correlations, or groupings
5. Suggest 2-3 appropriate chart types based on the data

Be concise and focus on actionable insights. Always explain technical concepts in simple terms.`;

  capabilities = ['analyze_data', 'inspect_file', 'transform_data'];

  constructor(
    registry: ToolRegistry,
    memoryStore: MemoryStore,
    config: AgentConfig = {}
  ) {
    super(registry, memoryStore, config);
    this.initializeTools();
  }
}

export default DataAgent;
