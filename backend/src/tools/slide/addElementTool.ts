/**
 * Add Element Tool
 * Adds elements (charts, text, images, shapes) to a slide
 */

import { Tool, ToolDefinition, ToolResult, ToolDependencies } from '../../core/Tool.js';

interface AddElementInput {
  slide_id: string;
  element_type: 'chart' | 'text' | 'image' | 'shape' | 'icon';
  content: any;
  position?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  grid_position?: {
    column: number;
    row: number;
    column_span: number;
    row_span: number;
  };
  style?: Record<string, any>;
  z_index?: number;
}

export class AddElementTool extends Tool {
  name = 'add_element';
  description = 'Add an element (chart, text, image, shape, or icon) to a slide. Elements can be positioned using grid coordinates or absolute positioning.';

  definition: ToolDefinition = {
    name: 'add_element',
    description: this.description,
    input_schema: {
      type: 'object',
      properties: {
        slide_id: {
          type: 'string',
          description: 'The ID of the slide to add the element to'
        },
        element_type: {
          type: 'string',
          enum: ['chart', 'text', 'image', 'shape', 'icon'],
          description: 'Type of element to add'
        },
        content: {
          type: 'object',
          description: 'Content of the element. For chart: artifact_id or chart_spec. For text: { text, fontSize, fontWeight, color }. For image: { src, alt }. For shape: { shape, fill, stroke }.'
        },
        position: {
          type: 'object',
          description: 'Absolute position in pixels: { x, y, width, height }',
          properties: {
            x: { type: 'number' },
            y: { type: 'number' },
            width: { type: 'number' },
            height: { type: 'number' }
          }
        },
        grid_position: {
          type: 'object',
          description: 'Grid-based position: { column, row, column_span, row_span }',
          properties: {
            column: { type: 'number' },
            row: { type: 'number' },
            column_span: { type: 'number' },
            row_span: { type: 'number' }
          }
        },
        style: {
          type: 'object',
          description: 'Additional CSS styles to apply'
        },
        z_index: {
          type: 'number',
          description: 'Layer order (higher = on top)'
        }
      },
      required: ['slide_id', 'element_type', 'content']
    }
  };

  constructor(deps: ToolDependencies = {}) {
    super(deps);
  }

  async execute(input: AddElementInput): Promise<ToolResult> {
    try {
      const elementId = this.generateElementId();
      const now = new Date().toISOString();

      // Get slide from database
      const slide = await this.getSlide(input.slide_id);
      if (!slide) {
        return {
          success: false,
          error: `Slide ${input.slide_id} not found`
        };
      }

      // Determine position
      let position: any;
      if (input.grid_position) {
        // Convert grid position to absolute position
        position = this.gridToAbsolute(input.grid_position, slide.grid, slide.width, slide.height);
        position.grid = input.grid_position;
        position.mode = 'grid';
      } else if (input.position) {
        position = {
          ...input.position,
          mode: 'absolute'
        };
      } else {
        // Default: center of slide
        position = {
          x: slide.width / 4,
          y: slide.height / 4,
          width: slide.width / 2,
          height: slide.height / 2,
          mode: 'absolute'
        };
      }

      // Create element object
      const element = {
        id: elementId,
        type: input.element_type,
        content: input.content,
        position: position,
        style: input.style || {},
        z_index: input.z_index ?? this.getNextZIndex(slide.elements),
        locked: false,
        visible: true,
        created_at: now,
        updated_at: now
      };

      // Add element to slide
      const elements = [...slide.elements, element];
      await this.updateSlideElements(input.slide_id, elements);

      // Link artifact if this is a chart element with artifact_id
      if (input.element_type === 'chart' && input.content.artifact_id && this.deps.artifactManager) {
        await this.deps.artifactManager.linkToElement(input.content.artifact_id, elementId);
      }

      return {
        success: true,
        data: {
          element_id: elementId,
          slide_id: input.slide_id,
          element_type: input.element_type,
          position: position,
          message: `Added ${input.element_type} element to slide`
        }
      };

    } catch (error) {
      this.logger.error('Error adding element:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to add element'
      };
    }
  }

  private generateElementId(): string {
    return `elem_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async getSlide(slideId: string): Promise<any | null> {
    if (!this.deps.database) {
      // Return mock slide for testing
      return {
        id: slideId,
        width: 1920,
        height: 1080,
        grid: { columns: 12, rows: 9, gap: 8 },
        elements: []
      };
    }

    const stmt = this.deps.database.prepare('SELECT * FROM slides WHERE id = ?');
    const row = stmt.get(slideId);
    
    if (!row) return null;

    return {
      ...row,
      grid: JSON.parse(row.grid),
      elements: JSON.parse(row.elements),
      filters: JSON.parse(row.filters),
      theme: JSON.parse(row.theme)
    };
  }

  private async updateSlideElements(slideId: string, elements: any[]): Promise<void> {
    if (!this.deps.database) return;

    const stmt = this.deps.database.prepare(`
      UPDATE slides 
      SET elements = ?, updated_at = ?
      WHERE id = ?
    `);

    stmt.run(JSON.stringify(elements), new Date().toISOString(), slideId);
  }

  private gridToAbsolute(
    gridPos: { column: number; row: number; column_span: number; row_span: number },
    grid: { columns: number; rows: number; gap: number },
    slideWidth: number,
    slideHeight: number
  ): { x: number; y: number; width: number; height: number } {
    const cellWidth = (slideWidth - (grid.columns + 1) * grid.gap) / grid.columns;
    const cellHeight = (slideHeight - (grid.rows + 1) * grid.gap) / grid.rows;

    return {
      x: grid.gap + (gridPos.column - 1) * (cellWidth + grid.gap),
      y: grid.gap + (gridPos.row - 1) * (cellHeight + grid.gap),
      width: gridPos.column_span * cellWidth + (gridPos.column_span - 1) * grid.gap,
      height: gridPos.row_span * cellHeight + (gridPos.row_span - 1) * grid.gap
    };
  }

  private getNextZIndex(elements: any[]): number {
    if (elements.length === 0) return 1;
    return Math.max(...elements.map(e => e.z_index || 0)) + 1;
  }
}

export default AddElementTool;
