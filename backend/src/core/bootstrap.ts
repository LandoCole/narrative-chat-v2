/**
 * Application Bootstrap
 * Initializes the dependency container, tool registry, and agents
 */

import { DependencyContainer, container } from './Container.js';
import { ToolRegistry } from './ToolRegistry.js';
import { ArtifactManager } from './ArtifactManager.js';
import { MemoryStore } from './MemoryStore.js';
import { db } from '../database/db.js';

// Import tools directly for now (config-based loading can be added later)
import { AnalyzeDataTool } from '../tools/data/analyzeDataTool.js';
import { GenerateChartTool } from '../tools/viz/generateChartTool.js';
import { CreateSlideTool } from '../tools/slide/createSlideTool.js';
import { AddElementTool } from '../tools/slide/addElementTool.js';

export interface BootstrapResult {
  container: DependencyContainer;
  registry: ToolRegistry;
  artifactManager: ArtifactManager;
  memoryStore: MemoryStore;
}

/**
 * Initialize all core services and tools
 */
export async function bootstrap(): Promise<BootstrapResult> {
  console.log('🚀 Bootstrapping application...');

  // Register core services
  container.registerInstance('database', db);
  
  // Create and register artifact manager
  const artifactManager = new ArtifactManager(db);
  container.registerInstance('artifactManager', artifactManager);
  
  // Create and register memory store
  const memoryStore = new MemoryStore(db);
  container.registerInstance('memoryStore', memoryStore);

  // Create file loader service (simple wrapper for now)
  const fileLoader = {
    load: (filepath: string) => {
      const fs = require('fs');
      return fs.readFileSync(filepath, 'utf-8');
    }
  };
  container.registerInstance('fileLoader', fileLoader);

  // Create tool registry
  const registry = new ToolRegistry();

  // Register tools manually (can be replaced with config-based loading)
  const toolDeps = {
    database: db,
    artifactManager,
    fileLoader,
    logger: console
  };

  // Data tools
  const analyzeDataTool = new AnalyzeDataTool(toolDeps);
  registry.registerTool(analyzeDataTool, ['data', 'orchestrator']);

  // Visualization tools
  const generateChartTool = new GenerateChartTool(toolDeps);
  registry.registerTool(generateChartTool, ['viz', 'orchestrator']);

  // Slide tools
  const createSlideTool = new CreateSlideTool(toolDeps);
  registry.registerTool(createSlideTool, ['slide', 'orchestrator']);

  const addElementTool = new AddElementTool(toolDeps);
  registry.registerTool(addElementTool, ['slide']);

  console.log(`✅ Registered ${registry.getToolNames().length} tools`);
  console.log(`   Tools: ${registry.getToolNames().join(', ')}`);

  return {
    container,
    registry,
    artifactManager,
    memoryStore
  };
}

/**
 * Get the global container instance
 */
export function getContainer(): DependencyContainer {
  return container;
}
