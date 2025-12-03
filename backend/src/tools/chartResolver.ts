import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { ChartTypeResolverInputSchema, ChartTypeResolverOutputSchema, type ChartTypeResolverInput, type ChartTypeResolverOutput } from '../schemas/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load chart catalog
const chartCatalogPath = join(__dirname, '../catalog/charts.json');
const chartCatalog = JSON.parse(readFileSync(chartCatalogPath, 'utf-8'));

const CHART_RESOLVER_SYSTEM_PROMPT = `You are a chart type resolver. Your job is to match user intent to the most appropriate chart type from the available catalog.

Available chart types:
${JSON.stringify(chartCatalog.charts.map((c: any) => ({
  chart_type: c.chart_type,
  chart_name: c.chart_name,
  description: c.description,
  use_cases: c.use_cases,
  keywords: c.keywords
})), null, 2)}

Match the user's data intent and axis intents to the best chart type. Consider:
1. The type of data (temporal, categorical, quantitative)
2. The relationship being shown (trend, comparison, correlation, distribution)
3. The chart type hint (if provided)
4. The keywords and use cases

Return the complete chart specification including:
- chart_type: The exact chart type identifier
- chart_name: The human-readable name
- data_contract: The required and optional columns with their types
- example_data: Sample data showing the expected structure
- demo_code: Observable Plot code example

Be precise and match exactly to one of the available chart types.`;

export async function resolveChartType(input: ChartTypeResolverInput): Promise<ChartTypeResolverOutput> {
  // Validate input
  const validatedInput = ChartTypeResolverInputSchema.parse(input);

  const prompt = `
Data intent: ${validatedInput.data_intent}
Chart type hint: ${validatedInput.chart_type_hint || 'none'}
X-axis intent: ${validatedInput.x_axis_intent || 'not specified'}
Y-axis intent: ${validatedInput.y_axis_intent || 'not specified'}

Select the best matching chart type and return ONLY the chart_type identifier (e.g., "lineY", "barY", "dot", etc.).
`;

  try {
    // Use generateText to get just the chart type
    const result = await generateText({
      model: openai('gpt-4o'),
      system: CHART_RESOLVER_SYSTEM_PROMPT,
      prompt: prompt,
      temperature: 0.2,
    });

    // Extract chart type from response
    const chartType = result.text.trim().replace(/['"]/g, '');
    
    // Look up the full chart specification from catalog
    const chart = chartCatalog.charts.find((c: any) => c.chart_type === chartType);
    
    if (!chart) {
      // Fallback: try to find by partial match or default to lineY
      console.warn(`Chart type "${chartType}" not found, defaulting to lineY`);
      const fallbackChart = chartCatalog.charts.find((c: any) => c.chart_type === 'lineY');
      return fallbackChart;
    }

    return {
      chart_type: chart.chart_type,
      chart_name: chart.chart_name,
      data_contract: chart.data_contract,
      example_data: chart.example_data,
      demo_code: chart.demo_code,
    };
  } catch (error) {
    console.error('Chart type resolution failed:', error);
    throw new Error(`Failed to resolve chart type: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

// Helper function to get chart by type (for direct lookup)
export function getChartByType(chartType: string): any {
  const chart = chartCatalog.charts.find((c: any) => c.chart_type === chartType);
  if (!chart) {
    throw new Error(`Chart type not found: ${chartType}`);
  }
  return chart;
}

// Helper function to list all available chart types
export function listChartTypes(): string[] {
  return chartCatalog.charts.map((c: any) => c.chart_type);
}
