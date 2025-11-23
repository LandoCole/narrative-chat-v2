import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { ThemeResolverOutputSchema, type ThemeResolverOutput } from '../schemas/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Load theme catalog
const themeCatalogPath = join(__dirname, '../catalog/themes.json');
const themeCatalog = JSON.parse(readFileSync(themeCatalogPath, 'utf-8'));

/**
 * Resolve theme by name
 * This is a simple lookup function (no LLM needed for MVP)
 */
export function resolveTheme(themeName: string): ThemeResolverOutput {
  const theme = themeCatalog.themes.find((t: any) => t.theme_name === themeName);
  
  if (!theme) {
    // Default to light theme if not found
    console.warn(`Theme not found: ${themeName}, defaulting to 'light'`);
    return resolveTheme('light');
  }

  // Validate against schema
  return ThemeResolverOutputSchema.parse(theme);
}

/**
 * List all available themes
 */
export function listThemes(): string[] {
  return themeCatalog.themes.map((t: any) => t.theme_name);
}

/**
 * Get theme metadata (name and description only)
 */
export function getThemeMetadata(): Array<{ name: string; description: string }> {
  return themeCatalog.themes.map((t: any) => ({
    name: t.theme_name,
    description: t.description
  }));
}
