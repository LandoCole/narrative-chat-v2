import { describe, it, expect } from 'vitest';
import { parseIntent } from '../agents/intentParser.js';
import type { IntentParserInput } from '../schemas/index.js';

describe('Intent Parser (Agent 1)', () => {
  it('should parse a simple time series request', async () => {
    const input: IntentParserInput = {
      user_message: 'Show sales over time',
      badges: [
        {
          id: 'badge-1',
          type: 'chart_type',
          label: 'Line Chart',
          value: 'line',
          prompt_injection: 'Create a line chart visualization.',
          removable: true
        }
      ]
    };

    const result = await parseIntent(input);

    expect(result).toHaveProperty('data_intent');
    expect(result).toHaveProperty('chart_type_hint');
    expect(result.chart_type_hint).toBe('line');
    expect(result.x_axis_intent).toContain('time');
    expect(result.y_axis_intent).toContain('sales');
  }, 15000); // 15 second timeout for LLM call

  it('should parse a categorical comparison request', async () => {
    const input: IntentParserInput = {
      user_message: 'Compare revenue by product category',
      badges: [
        {
          id: 'badge-1',
          type: 'chart_type',
          label: 'Bar Chart',
          value: 'bar',
          prompt_injection: 'Create a bar chart visualization.',
          removable: true
        }
      ]
    };

    const result = await parseIntent(input);

    expect(result).toHaveProperty('data_intent');
    expect(result.chart_type_hint).toBe('bar');
    expect(result.data_intent).toContain('revenue');
    expect(result.data_intent).toContain('category');
  }, 15000);

  it('should handle theme badges', async () => {
    const input: IntentParserInput = {
      user_message: 'Show sales trends',
      badges: [
        {
          id: 'badge-1',
          type: 'theme',
          label: 'Dark Theme',
          value: 'dark',
          prompt_injection: 'Use dark theme with high contrast colors.',
          removable: true
        }
      ]
    };

    const result = await parseIntent(input);

    expect(result.theme).toBe('dark');
  }, 15000);
});
