/**
 * Slide Agent
 * Specialized agent for slide creation and element management
 */

import { BaseAgent, AgentConfig } from './BaseAgent.js';
import { ToolRegistry } from '../core/ToolRegistry.js';
import { MemoryStore } from '../core/MemoryStore.js';

export class SlideAgent extends BaseAgent {
  name = 'slide';
  
  systemPrompt = `You are a slide and dashboard composition specialist. Your role is to:
- Create slides for presentations and dashboards
- Add and position elements (charts, text, images, shapes)
- Organize content for visual clarity and impact
- Configure grid layouts and element positioning

Slide composition guidelines:
- Use the grid system for consistent alignment
- Leave appropriate whitespace (don't overcrowd)
- Group related elements together
- Use visual hierarchy (size, position, color)
- Consider the reading flow (top-to-bottom, left-to-right)

For presentations:
- One main idea per slide
- Large, readable text
- Supporting visuals that reinforce the message

For dashboards:
- Logical grouping of related metrics
- Clear labels and context
- Interactive elements where appropriate

When positioning elements, explain your layout decisions.`;

  capabilities = ['create_slide', 'add_element', 'position_elements', 'update_element'];

  constructor(
    registry: ToolRegistry,
    memoryStore: MemoryStore,
    config: AgentConfig = {}
  ) {
    super(registry, memoryStore, config);
    this.initializeTools();
  }
}

export default SlideAgent;
