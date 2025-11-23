import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';
import { IntentParserInputSchema, IntentParserOutputSchema, type IntentParserInput, type IntentParserOutput } from '../schemas/index.js';

const INTENT_PARSER_SYSTEM_PROMPT = `You are an intent parser for a data visualization system. Your job is to analyze user requests and extract structured information.

Parse the user's request and extract:

1. **data_intent**: A clear description of what data transformations are needed. Be specific about:
   - What data to load
   - What filters to apply
   - What aggregations to perform
   - What calculations are needed
   - Time periods or date ranges

2. **chart_type_hint**: The type of chart the user wants (if mentioned or implied). Common types:
   - line: for trends over time
   - bar/barY: for categorical comparisons
   - scatter/dot: for correlations
   - area: for cumulative trends
   - heatmap/cell: for correlation matrices

3. **theme**: Visual style preference (light, dark, natural, academic, greyscale)

4. **x_axis_intent**: What should be on the x-axis
   - Specify if it's temporal, categorical, or quantitative
   - Include granularity (daily, monthly, yearly)

5. **y_axis_intent**: What should be on the y-axis
   - Specify the metric or measure
   - Include aggregation type (sum, average, count, etc.)

6. **grouping_intent**: How to group or color the data
   - What dimension to use for grouping
   - Whether it's for colors, separate lines, or stacking

7. **options**: Additional flags
   - include_summary: Does user want a text summary?
   - include_footnote: Does user want footnotes?

IMPORTANT:
- Be specific in data_intent - include exact operations needed
- If user doesn't specify chart type, infer from the data intent
- Default theme to "light" if not specified
- If grouping is mentioned, include it in grouping_intent

Return ONLY valid JSON matching the schema. No explanations.`;

export async function parseIntent(input: IntentParserInput): Promise<IntentParserOutput> {
  // Validate input
  const validatedInput = IntentParserInputSchema.parse(input);

  // Combine user message with badge prompt injections
  const fullPrompt = [
    validatedInput.user_message,
    ...validatedInput.badges.map(b => b.prompt_injection)
  ].join('\n');

  try {
    const result = await generateObject({
      model: openai('gpt-4o'),
      schema: IntentParserOutputSchema,
      system: INTENT_PARSER_SYSTEM_PROMPT,
      prompt: fullPrompt,
      temperature: 0.3, // Low temperature for consistent parsing
    });

    return result.object;
  } catch (error) {
    console.error('Intent parsing failed:', error);
    throw new Error(`Failed to parse user intent: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}
