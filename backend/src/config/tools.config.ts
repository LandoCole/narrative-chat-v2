/**
 * Tools Configuration
 * Define all available tools, their modules, and agent assignments
 */

import { ToolConfig } from '../core/ToolRegistry.js';

export const toolsConfig: ToolConfig[] = [
  // Data Analysis Tools
  {
    name: 'analyze_data',
    module: '../tools/data/analyzeDataTool.js',
    enabled: true,
    agents: ['data', 'orchestrator'],
    timeout: 30000,
    dependencies: ['fileLoader', 'database']
  },
  {
    name: 'inspect_file',
    module: '../tools/data/inspectFileTool.js',
    enabled: true,
    agents: ['data', 'orchestrator'],
    timeout: 10000,
    dependencies: ['fileLoader']
  },

  // Visualization Tools
  {
    name: 'generate_chart',
    module: '../tools/viz/generateChartTool.js',
    enabled: true,
    agents: ['viz', 'orchestrator'],
    timeout: 30000,
    dependencies: ['fileLoader', 'database', 'artifactManager']
  },
  {
    name: 'recommend_chart',
    module: '../tools/viz/recommendChartTool.js',
    enabled: true,
    agents: ['viz'],
    timeout: 15000,
    dependencies: []
  },

  // Slide Tools
  {
    name: 'create_slide',
    module: '../tools/slide/createSlideTool.js',
    enabled: true,
    agents: ['slide', 'orchestrator'],
    timeout: 10000,
    dependencies: ['database']
  },
  {
    name: 'add_element',
    module: '../tools/slide/addElementTool.js',
    enabled: true,
    agents: ['slide'],
    timeout: 10000,
    dependencies: ['database', 'artifactManager']
  },
  {
    name: 'position_elements',
    module: '../tools/slide/positionElementsTool.js',
    enabled: true,
    agents: ['slide'],
    timeout: 10000,
    dependencies: ['database']
  },
  {
    name: 'update_element',
    module: '../tools/slide/updateElementTool.js',
    enabled: true,
    agents: ['slide'],
    timeout: 10000,
    dependencies: ['database']
  },

  // Content Tools
  {
    name: 'generate_text',
    module: '../tools/content/generateTextTool.js',
    enabled: true,
    agents: ['content'],
    timeout: 20000,
    dependencies: []
  },
  {
    name: 'describe_analysis',
    module: '../tools/content/describeAnalysisTool.js',
    enabled: true,
    agents: ['content'],
    timeout: 20000,
    dependencies: ['artifactManager']
  },

  // Style Tools
  {
    name: 'apply_theme',
    module: '../tools/style/applyThemeTool.js',
    enabled: true,
    agents: ['style'],
    timeout: 10000,
    dependencies: ['database']
  },

  // Filter/Dashboard Tools
  {
    name: 'create_filter',
    module: '../tools/dashboard/createFilterTool.js',
    enabled: true,
    agents: ['slide', 'orchestrator'],
    timeout: 10000,
    dependencies: ['database']
  },
  {
    name: 'link_filter',
    module: '../tools/dashboard/linkFilterTool.js',
    enabled: true,
    agents: ['slide'],
    timeout: 10000,
    dependencies: ['database']
  },

  // Export Tools
  {
    name: 'export_pdf',
    module: '../tools/export/exportPdfTool.js',
    enabled: false, // Enable when implemented
    agents: ['orchestrator'],
    timeout: 60000,
    dependencies: ['database']
  },
  {
    name: 'export_html',
    module: '../tools/export/exportHtmlTool.js',
    enabled: false, // Enable when implemented
    agents: ['orchestrator'],
    timeout: 60000,
    dependencies: ['database']
  }
];

/**
 * Get enabled tools only
 */
export function getEnabledTools(): ToolConfig[] {
  return toolsConfig.filter(t => t.enabled);
}

/**
 * Get tools for a specific agent
 */
export function getToolsForAgent(agentName: string): ToolConfig[] {
  return toolsConfig.filter(t => t.enabled && t.agents.includes(agentName));
}
