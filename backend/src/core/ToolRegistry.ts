/**
 * Config-Driven Tool Registry
 * Manages tool registration, loading, and access by agents
 */

import { Tool } from './Tool.js';
import { DependencyContainer } from './Container.js';

export interface ToolConfig {
  name: string;
  module: string;
  enabled: boolean;
  agents: string[];
  rateLimit?: {
    requests: number;
    windowMs: number;
  };
  timeout?: number;
  dependencies?: string[];
}

export interface ToolRegistryOptions {
  toolsDir?: string;
}

export class ToolRegistry {
  private tools: Map<string, Tool> = new Map();
  private toolsByAgent: Map<string, Tool[]> = new Map();
  private toolConfigs: Map<string, ToolConfig> = new Map();

  constructor(private options: ToolRegistryOptions = {}) {}

  /**
   * Load tools from configuration array
   */
  async loadFromConfig(
    configs: ToolConfig[],
    container: DependencyContainer
  ): Promise<void> {
    for (const config of configs) {
      if (!config.enabled) {
        console.log(`⏭️  Tool '${config.name}' is disabled, skipping`);
        continue;
      }

      try {
        await this.loadTool(config, container);
      } catch (error) {
        console.error(`❌ Failed to load tool '${config.name}':`, error);
      }
    }

    console.log(`✅ Tool Registry loaded ${this.tools.size} tools`);
  }

  /**
   * Load a single tool from config
   */
  private async loadTool(
    config: ToolConfig,
    container: DependencyContainer
  ): Promise<void> {
    // Resolve dependencies from container
    const dependencies: Record<string, any> = {};
    if (config.dependencies) {
      for (const depName of config.dependencies) {
        if (container.has(depName)) {
          dependencies[depName] = container.resolve(depName);
        } else {
          console.warn(`⚠️  Dependency '${depName}' not found for tool '${config.name}'`);
        }
      }
    }

    // Dynamic import of tool module
    const modulePath = config.module;
    const ToolModule = await import(modulePath);
    
    // Get the default export or first exported class
    const ToolClass = ToolModule.default || Object.values(ToolModule)[0];
    
    if (!ToolClass) {
      throw new Error(`No tool class found in module '${modulePath}'`);
    }

    // Instantiate tool with dependencies
    const tool: Tool = new ToolClass(dependencies);
    
    // Store tool and config
    this.tools.set(config.name, tool);
    this.toolConfigs.set(config.name, config);

    // Map tool to agents
    for (const agentName of config.agents) {
      if (!this.toolsByAgent.has(agentName)) {
        this.toolsByAgent.set(agentName, []);
      }
      this.toolsByAgent.get(agentName)!.push(tool);
    }

    console.log(`  ✅ Loaded tool '${config.name}' for agents: ${config.agents.join(', ')}`);
  }

  /**
   * Register a tool instance directly (for backward compatibility)
   */
  registerTool(tool: Tool, agents: string[] = ['orchestrator']): void {
    this.tools.set(tool.name, tool);
    
    for (const agentName of agents) {
      if (!this.toolsByAgent.has(agentName)) {
        this.toolsByAgent.set(agentName, []);
      }
      this.toolsByAgent.get(agentName)!.push(tool);
    }
  }

  /**
   * Get a tool by name
   */
  get(name: string): Tool | undefined {
    return this.tools.get(name);
  }

  /**
   * Get all tools available to a specific agent
   */
  getToolsForAgent(agentName: string): Tool[] {
    return this.toolsByAgent.get(agentName) || [];
  }

  /**
   * Get tool definitions for Claude API (for a specific agent)
   */
  getToolDefinitionsForAgent(agentName: string): any[] {
    const tools = this.getToolsForAgent(agentName);
    return tools.map(t => t.definition);
  }

  /**
   * Get all registered tool names
   */
  getToolNames(): string[] {
    return Array.from(this.tools.keys());
  }

  /**
   * Get all registered tools
   */
  getAllTools(): Tool[] {
    return Array.from(this.tools.values());
  }

  /**
   * Get tool config by name
   */
  getConfig(name: string): ToolConfig | undefined {
    return this.toolConfigs.get(name);
  }

  /**
   * Check if a tool exists
   */
  has(name: string): boolean {
    return this.tools.has(name);
  }

  /**
   * Get agent names that have access to a tool
   */
  getAgentsForTool(toolName: string): string[] {
    const config = this.toolConfigs.get(toolName);
    return config?.agents || [];
  }
}
