/**
 * Create Slide Tool
 * Creates a new slide in a project/presentation
 */

import { Tool, ToolDefinition, ToolResult, ToolDependencies, Artifact } from '../../core/Tool.js';

interface CreateSlideInput {
  title?: string;
  aspect_ratio?: '16:9' | '4:3' | '3:4' | '1:1';
  mode?: 'presentation' | 'dashboard';
  grid_columns?: number;
  grid_rows?: number;
  theme?: string;
}

export class CreateSlideTool extends Tool {
  name = 'create_slide';
  description = 'Create a new slide for a presentation or dashboard. Slides can contain charts, text, images, and other elements.';

  definition: ToolDefinition = {
    name: 'create_slide',
    description: this.description,
    input_schema: {
      type: 'object',
      properties: {
        title: {
          type: 'string',
          description: 'Title for the slide (optional)'
        },
        aspect_ratio: {
          type: 'string',
          enum: ['16:9', '4:3', '3:4', '1:1'],
          description: 'Aspect ratio of the slide (default: 16:9)'
        },
        mode: {
          type: 'string',
          enum: ['presentation', 'dashboard'],
          description: 'Slide mode - presentation for static slides, dashboard for interactive (default: presentation)'
        },
        grid_columns: {
          type: 'number',
          description: 'Number of grid columns for element positioning (default: 12)'
        },
        grid_rows: {
          type: 'number',
          description: 'Number of grid rows for element positioning (default: 9)'
        },
        theme: {
          type: 'string',
          description: 'Theme name to apply (optional)'
        }
      },
      required: []
    }
  };

  constructor(deps: ToolDependencies = {}) {
    super(deps);
  }

  async execute(input: CreateSlideInput): Promise<ToolResult> {
    try {
      const slideId = this.generateSlideId();
      const now = new Date().toISOString();

      // Default values
      const aspectRatio = input.aspect_ratio || '16:9';
      const mode = input.mode || 'presentation';
      const gridColumns = input.grid_columns || 12;
      const gridRows = input.grid_rows || 9;

      // Calculate dimensions based on aspect ratio
      const dimensions = this.getDimensions(aspectRatio);

      // Create slide object
      const slide = {
        id: slideId,
        thread_id: this.context?.thread_id,
        title: input.title || 'Untitled Slide',
        aspect_ratio: aspectRatio,
        mode: mode,
        width: dimensions.width,
        height: dimensions.height,
        grid: {
          enabled: true,
          columns: gridColumns,
          rows: gridRows,
          gap: 8,
          snap: true
        },
        elements: [],
        filters: [],
        theme: input.theme ? {
          name: input.theme,
          background: '#ffffff',
          foreground: '#000000'
        } : {
          name: 'default',
          background: '#ffffff',
          foreground: '#000000'
        },
        position: 0,
        created_at: now,
        updated_at: now
      };

      // Save to database if available
      if (this.deps.database && this.context?.thread_id) {
        await this.saveSlide(slide);
      }

      // Create artifact for the slide
      const artifact: Artifact = {
        id: slideId,
        type: 'slide',
        title: slide.title,
        content: slide,
        metadata: {
          aspect_ratio: aspectRatio,
          mode: mode,
          grid: `${gridColumns}x${gridRows}`
        }
      };

      return {
        success: true,
        data: {
          slide_id: slideId,
          title: slide.title,
          aspect_ratio: aspectRatio,
          mode: mode,
          dimensions: dimensions,
          grid: slide.grid,
          message: `Created ${mode} slide "${slide.title}" with ${aspectRatio} aspect ratio`
        },
        artifacts: [artifact]
      };

    } catch (error) {
      this.logger.error('Error creating slide:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to create slide'
      };
    }
  }

  private generateSlideId(): string {
    return `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private getDimensions(aspectRatio: string): { width: number; height: number } {
    const baseWidth = 1920;
    
    switch (aspectRatio) {
      case '16:9':
        return { width: baseWidth, height: Math.round(baseWidth * 9 / 16) };
      case '4:3':
        return { width: baseWidth, height: Math.round(baseWidth * 3 / 4) };
      case '3:4':
        return { width: Math.round(baseWidth * 3 / 4), height: baseWidth };
      case '1:1':
        return { width: baseWidth, height: baseWidth };
      default:
        return { width: baseWidth, height: Math.round(baseWidth * 9 / 16) };
    }
  }

  private async saveSlide(slide: any): Promise<void> {
    const db = this.deps.database;
    
    // Ensure slides table exists
    db.exec(`
      CREATE TABLE IF NOT EXISTS slides (
        id TEXT PRIMARY KEY,
        thread_id TEXT NOT NULL,
        title TEXT NOT NULL,
        aspect_ratio TEXT NOT NULL,
        mode TEXT NOT NULL,
        width INTEGER NOT NULL,
        height INTEGER NOT NULL,
        grid TEXT NOT NULL,
        elements TEXT NOT NULL,
        filters TEXT NOT NULL,
        theme TEXT NOT NULL,
        position INTEGER NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
      )
    `);

    const stmt = db.prepare(`
      INSERT INTO slides (id, thread_id, title, aspect_ratio, mode, width, height, grid, elements, filters, theme, position, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      slide.id,
      slide.thread_id,
      slide.title,
      slide.aspect_ratio,
      slide.mode,
      slide.width,
      slide.height,
      JSON.stringify(slide.grid),
      JSON.stringify(slide.elements),
      JSON.stringify(slide.filters),
      JSON.stringify(slide.theme),
      slide.position,
      slide.created_at,
      slide.updated_at
    );
  }
}

export default CreateSlideTool;
