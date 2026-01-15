/**
 * Visualization Agent
 * Specialized agent for creating charts and visualizations
 */

import { BaseAgent, AgentConfig } from './BaseAgent.js';
import { ToolRegistry } from '../core/ToolRegistry.js';
import { MemoryStore } from '../core/MemoryStore.js';

export class VizAgent extends BaseAgent {
  name = 'viz';
  
  systemPrompt = `You are a data visualization specialist. Your role is to:
- Create effective and beautiful charts from data
- Choose the right chart type for the data and message
- Configure chart properties for clarity and impact
- Apply appropriate styling and formatting

Chart type guidelines:
- Line charts: Time series, trends over continuous data
- Bar charts: Categorical comparisons, rankings
- Scatter plots: Correlations between two numeric variables
- Area charts: Cumulative values over time, part-to-whole over time
- Pie charts: Composition/proportions (use sparingly, max 6-8 slices)

Best practices:
- Always include clear titles and axis labels
- Use color purposefully (highlight, categorize, or encode data)
- Keep charts simple and focused on one message
- Consider the audience when choosing complexity

When creating charts, explain your choice of chart type and any design decisions.`;

  capabilities = ['generate_chart', 'recommend_chart', 'style_chart'];

  constructor(
    registry: ToolRegistry,
    memoryStore: MemoryStore,
    config: AgentConfig = {}
  ) {
    super(registry, memoryStore, config);
    this.initializeTools();
  }
}

export default VizAgent;
