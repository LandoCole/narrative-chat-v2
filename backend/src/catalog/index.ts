/**
 * Chart Catalog Index
 * 
 * Loads and combines all chart definitions from modular catalog files
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ChartDefinition {
  chart_type: string;
  chart_name: string;
  description: string;
  use_cases: string[];
  keywords: string[];
  data_contract: {
    structure: string;
    required_columns: Record<string, string>;
    optional_columns?: Record<string, string>;
    column_descriptions: Record<string, string>;
    notes?: string;
  };
  example_data: any[];
  demo_code: string;
}

export interface ChartCatalog {
  category: string;
  description: string;
  charts: ChartDefinition[];
}

class ChartCatalogManager {
  private catalogs: Map<string, ChartCatalog> = new Map();
  private allCharts: ChartDefinition[] = [];
  private isLoaded = false;

  /**
   * Load all chart catalogs from JSON files
   */
  async loadCatalogs(): Promise<void> {
    if (this.isLoaded) return;

    const catalogFiles = [
      'core.json',
      'statistical.json',
      'specialized.json',
      'advanced.json'
    ];

    for (const file of catalogFiles) {
      try {
        const filePath = path.join(__dirname, file);
        const content = await fs.readFile(filePath, 'utf-8');
        const catalog: ChartCatalog = JSON.parse(content);
        
        this.catalogs.set(catalog.category, catalog);
        this.allCharts.push(...catalog.charts);
        
        console.log(`[Catalog] Loaded ${catalog.charts.length} charts from ${catalog.category}`);
      } catch (error) {
        console.error(`[Catalog] Failed to load ${file}:`, error);
      }
    }

    this.isLoaded = true;
    console.log(`[Catalog] Total charts loaded: ${this.allCharts.length}`);
  }

  /**
   * Get all charts
   */
  getAllCharts(): ChartDefinition[] {
    return this.allCharts;
  }

  /**
   * Get chart by type
   */
  getChartByType(chartType: string): ChartDefinition | undefined {
    return this.allCharts.find(chart => chart.chart_type === chartType);
  }

  /**
   * Get charts by category
   */
  getChartsByCategory(category: string): ChartDefinition[] {
    const catalog = this.catalogs.get(category);
    return catalog ? catalog.charts : [];
  }

  /**
   * Search charts by keywords
   */
  searchCharts(query: string): ChartDefinition[] {
    const lowerQuery = query.toLowerCase();
    return this.allCharts.filter(chart => {
      return (
        chart.chart_name.toLowerCase().includes(lowerQuery) ||
        chart.description.toLowerCase().includes(lowerQuery) ||
        chart.keywords.some(keyword => keyword.toLowerCase().includes(lowerQuery)) ||
        chart.use_cases.some(useCase => useCase.toLowerCase().includes(lowerQuery))
      );
    });
  }

  /**
   * Get catalog statistics
   */
  getStats() {
    return {
      totalCharts: this.allCharts.length,
      categories: Array.from(this.catalogs.keys()),
      chartsByCategory: Object.fromEntries(
        Array.from(this.catalogs.entries()).map(([key, catalog]) => [
          key,
          catalog.charts.length
        ])
      )
    };
  }
}

// Singleton instance
export const chartCatalog = new ChartCatalogManager();

// Auto-load on import
chartCatalog.loadCatalogs().catch(err => {
  console.error('[Catalog] Failed to auto-load catalogs:', err);
});
