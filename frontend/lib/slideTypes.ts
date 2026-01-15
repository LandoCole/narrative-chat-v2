/**
 * Slide and Element Types
 * Core type definitions for the slide/dashboard system
 */

// Aspect ratio options
export type AspectRatio = '16:9' | '4:3' | '3:4' | '1:1';

// Slide mode
export type SlideMode = 'presentation' | 'dashboard';

// Element types
export type ElementType = 'chart' | 'text' | 'image' | 'shape' | 'icon' | 'table';

// Position mode
export type PositionMode = 'grid' | 'absolute';

// Grid configuration
export interface GridConfig {
  enabled: boolean;
  columns: number;
  rows: number;
  gap: number;
  snap: boolean;
}

// Grid position (for grid mode)
export interface GridPosition {
  column: number;
  row: number;
  columnSpan: number;
  rowSpan: number;
}

// Absolute position (for freeform mode)
export interface AbsolutePosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

// Combined position
export interface ElementPosition extends AbsolutePosition {
  mode: PositionMode;
  grid?: GridPosition;
}

// Font configuration
export interface FontConfig {
  family: string;
  fallback: string;
}

export interface FontSettings {
  heading: FontConfig;
  body: FontConfig;
  caption: FontConfig;
}

export interface FontSizeSettings {
  title: number;
  subtitle: number;
  heading1: number;
  heading2: number;
  heading3: number;
  body: number;
  caption: number;
  footnote: number;
}

// Color palette configuration
export interface ColorPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  success: string;
  warning: string;
  error: string;
  chartColors: string[];
}

// Background configuration
export interface BackgroundConfig {
  type: 'solid' | 'gradient' | 'image' | 'pattern';
  color?: string;
  gradient?: {
    type: 'linear' | 'radial';
    angle?: number;
    stops: { color: string; position: number }[];
  };
  image?: {
    url: string;
    fit: 'cover' | 'contain' | 'fill' | 'tile';
    opacity: number;
    position: 'center' | 'top' | 'bottom' | 'left' | 'right';
  };
  pattern?: {
    type: 'dots' | 'lines' | 'grid' | 'diagonal';
    color: string;
    opacity: number;
    size: number;
  };
}

// Page number configuration
export interface PageNumberConfig {
  enabled: boolean;
  position: 'bottom-left' | 'bottom-center' | 'bottom-right' | 'top-left' | 'top-center' | 'top-right';
  format: 'number' | 'number-total' | 'roman' | 'custom';
  customFormat?: string;
  startFrom: number;
  excludeFirst: boolean;
  fontSize: number;
  color: string;
  fontFamily?: string;
}

// Header/Footer configuration
export interface HeaderFooterConfig {
  header?: {
    enabled: boolean;
    left?: string;
    center?: string;
    right?: string;
    fontSize: number;
    color: string;
  };
  footer?: {
    enabled: boolean;
    left?: string;
    center?: string;
    right?: string;
    fontSize: number;
    color: string;
  };
}

// Slide layout template
export type LayoutType = 'title' | 'title-content' | 'section' | 'two-column' | 'comparison' | 'content-only' | 'blank' | 'custom';

export interface TemplateElement {
  id: string;
  type: ElementType;
  placeholderType?: 'title' | 'subtitle' | 'content' | 'image' | 'chart' | 'text' | 'footer' | 'pageNumber' | 'date' | 'logo';
  content: ChartContent | TextContent | ImageContent | ShapeContent | IconContent | TableContent;
  position: ElementPosition;
  style: ElementStyle;
  zIndex: number;
  locked: boolean; // If true, element cannot be edited on slides using this template
  visible: boolean;
  name?: string;
  placeholderText?: string; // Text shown in placeholder (e.g., "Click to add title")
}

export interface SlideTemplate {
  id: string;
  name: string;
  layoutType: LayoutType;
  description?: string;
  thumbnail?: string;
  background?: BackgroundConfig;
  elements: TemplateElement[]; // Template elements (locked or placeholder)
  aspectRatio: AspectRatio;
  width: number;
  height: number;
  isDefault?: boolean;
  isCustom?: boolean;
  createdAt: string;
  updatedAt: string;
}

// Slide element with template linking
export interface LinkedSlideElement extends SlideElement {
  templateElementId?: string; // Links to template element if derived from template
  isOverridden?: boolean; // True if user has modified this from template default
}

// Master slide / presentation-wide styles
export interface PresentationStyles {
  fonts: FontSettings;
  fontSizes: FontSizeSettings;
  colorPalette: ColorPalette;
  defaultBackground: BackgroundConfig;
  pageNumbers: PageNumberConfig;
  headerFooter: HeaderFooterConfig;
  templates: SlideTemplate[];
  defaultTemplateId?: string;
  logoUrl?: string;
  logoPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  logoSize?: number;
}

// Theme configuration (legacy, kept for compatibility)
export interface SlideTheme {
  name: string;
  background: string;
  foreground: string;
  accent?: string;
  fontFamily?: string;
}

// Filter configuration (for dashboard mode)
export interface FilterConfig {
  id: string;
  type: 'dropdown' | 'range' | 'date' | 'checkbox' | 'search';
  column: string;
  label: string;
  values: any[];
  selected: any[];
  linkedElements: string[];
}

// Chart content
export interface ChartContent {
  artifactId?: string;
  chartSpec?: any;
  data?: any[];
}

// Text content
export interface TextContent {
  text: string;
  fontSize?: number;
  fontWeight?: 'normal' | 'bold' | 'light';
  fontStyle?: 'normal' | 'italic';
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  backgroundColor?: string;
  padding?: number;
}

// Image content
export interface ImageContent {
  src: string;
  alt?: string;
  objectFit?: 'contain' | 'cover' | 'fill' | 'none';
}

// Shape content
export interface ShapeContent {
  shape: 'rectangle' | 'circle' | 'triangle' | 'line' | 'arrow';
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  borderRadius?: number;
}

// Icon content
export interface IconContent {
  name: string;
  size?: number;
  color?: string;
}

// Table content
export interface TableContent {
  headers: string[];
  rows: any[][];
  striped?: boolean;
  bordered?: boolean;
}

// Element style
export interface ElementStyle {
  opacity?: number;
  borderRadius?: number;
  border?: string;
  boxShadow?: string;
  backgroundColor?: string;
  padding?: number;
}

// Slide element
export interface SlideElement {
  id: string;
  type: ElementType;
  content: ChartContent | TextContent | ImageContent | ShapeContent | IconContent | TableContent;
  position: ElementPosition;
  style: ElementStyle;
  zIndex: number;
  locked: boolean;
  visible: boolean;
  name?: string;
  createdAt: string;
  updatedAt: string;
}

// Slide
export interface Slide {
  id: string;
  threadId: string;
  projectId?: string;
  templateId?: string; // Links to template if using one
  title: string;
  aspectRatio: AspectRatio;
  mode: SlideMode;
  width: number;
  height: number;
  grid: GridConfig;
  elements: (SlideElement | LinkedSlideElement)[];
  filters: FilterConfig[];
  theme: SlideTheme;
  position: number;
  createdAt: string;
  updatedAt: string;
}

// Slide deck (collection of slides)
export interface SlideDeck {
  id: string;
  projectId: string;
  title: string;
  slides: Slide[];
  theme: SlideTheme;
  styles?: PresentationStyles;
  createdAt: string;
  updatedAt: string;
}

// Drag item types for react-dnd
export const DragItemTypes = {
  ELEMENT: 'element',
  NEW_ELEMENT: 'new_element',
  RESIZE_HANDLE: 'resize_handle',
} as const;

// Drag item data
export interface DragItem {
  type: string;
  elementId?: string;
  elementType?: ElementType;
  initialPosition?: ElementPosition;
}

// Resize handle positions
export type ResizeHandle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

// Selection state
export interface SelectionState {
  selectedIds: string[];
  hoveredId: string | null;
}

// Slide editor state
export interface SlideEditorState {
  activeSlideId: string | null;
  selection: SelectionState;
  gridVisible: boolean;
  snapToGrid: boolean;
  zoom: number;
  panOffset: { x: number; y: number };
}

// Helper functions
export function getAspectRatioDimensions(
  aspectRatio: AspectRatio,
  baseWidth: number = 1920
): { width: number; height: number } {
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

export function gridToAbsolute(
  gridPos: GridPosition,
  grid: GridConfig,
  slideWidth: number,
  slideHeight: number
): AbsolutePosition {
  const cellWidth = (slideWidth - (grid.columns + 1) * grid.gap) / grid.columns;
  const cellHeight = (slideHeight - (grid.rows + 1) * grid.gap) / grid.rows;

  return {
    x: grid.gap + (gridPos.column - 1) * (cellWidth + grid.gap),
    y: grid.gap + (gridPos.row - 1) * (cellHeight + grid.gap),
    width: gridPos.columnSpan * cellWidth + (gridPos.columnSpan - 1) * grid.gap,
    height: gridPos.rowSpan * cellHeight + (gridPos.rowSpan - 1) * grid.gap,
  };
}

export function absoluteToGrid(
  absPos: AbsolutePosition,
  grid: GridConfig,
  slideWidth: number,
  slideHeight: number
): GridPosition {
  const cellWidth = (slideWidth - (grid.columns + 1) * grid.gap) / grid.columns;
  const cellHeight = (slideHeight - (grid.rows + 1) * grid.gap) / grid.rows;

  const column = Math.max(1, Math.round((absPos.x - grid.gap) / (cellWidth + grid.gap)) + 1);
  const row = Math.max(1, Math.round((absPos.y - grid.gap) / (cellHeight + grid.gap)) + 1);
  const columnSpan = Math.max(1, Math.round(absPos.width / (cellWidth + grid.gap)));
  const rowSpan = Math.max(1, Math.round(absPos.height / (cellHeight + grid.gap)));

  return {
    column: Math.min(column, grid.columns),
    row: Math.min(row, grid.rows),
    columnSpan: Math.min(columnSpan, grid.columns - column + 1),
    rowSpan: Math.min(rowSpan, grid.rows - row + 1),
  };
}

export function createDefaultSlide(threadId: string): Slide {
  const now = new Date().toISOString();
  return {
    id: `slide_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    threadId,
    title: 'Untitled Slide',
    aspectRatio: '16:9',
    mode: 'presentation',
    width: 1920,
    height: 1080,
    grid: {
      enabled: true,
      columns: 12,
      rows: 9,
      gap: 16,
      snap: true,
    },
    elements: [],
    filters: [],
    theme: {
      name: 'default',
      background: '#ffffff',
      foreground: '#000000',
    },
    position: 0,
    createdAt: now,
    updatedAt: now,
  };
}

// Default presentation styles
export function createDefaultPresentationStyles(): PresentationStyles {
  return {
    fonts: {
      heading: { family: 'Inter', fallback: 'system-ui, sans-serif' },
      body: { family: 'Inter', fallback: 'system-ui, sans-serif' },
      caption: { family: 'Inter', fallback: 'system-ui, sans-serif' },
    },
    fontSizes: {
      title: 72,
      subtitle: 36,
      heading1: 48,
      heading2: 36,
      heading3: 28,
      body: 20,
      caption: 16,
      footnote: 12,
    },
    colorPalette: {
      id: 'default',
      name: 'Default',
      primary: '#2563eb',
      secondary: '#7c3aed',
      accent: '#f59e0b',
      background: '#ffffff',
      surface: '#f8fafc',
      text: '#0f172a',
      textSecondary: '#64748b',
      success: '#22c55e',
      warning: '#f59e0b',
      error: '#ef4444',
      chartColors: ['#2563eb', '#7c3aed', '#f59e0b', '#22c55e', '#ef4444', '#06b6d4', '#ec4899', '#84cc16'],
    },
    defaultBackground: {
      type: 'solid',
      color: '#ffffff',
    },
    pageNumbers: {
      enabled: false,
      position: 'bottom-right',
      format: 'number',
      startFrom: 1,
      excludeFirst: true,
      fontSize: 14,
      color: '#64748b',
    },
    headerFooter: {
      header: {
        enabled: false,
        fontSize: 12,
        color: '#64748b',
      },
      footer: {
        enabled: false,
        fontSize: 12,
        color: '#64748b',
      },
    },
    templates: getDefaultTemplates(),
    defaultTemplateId: 'title-content',
  };
}

// Helper to create a template element
function createTemplateElement(
  id: string,
  placeholderType: TemplateElement['placeholderType'],
  x: number,
  y: number,
  width: number,
  height: number,
  options: {
    fontSize?: number;
    fontWeight?: 'normal' | 'bold' | 'light';
    textAlign?: 'left' | 'center' | 'right';
    color?: string;
    locked?: boolean;
    placeholderText?: string;
  } = {}
): TemplateElement {
  const slideWidth = 1920;
  const slideHeight = 1080;
  
  return {
    id,
    type: 'text',
    placeholderType,
    content: {
      text: options.placeholderText || `Click to add ${placeholderType}`,
      fontSize: options.fontSize || 24,
      fontWeight: options.fontWeight || 'normal',
      textAlign: options.textAlign || 'left',
      color: options.color || '#000000',
    } as TextContent,
    position: {
      x: (x / 100) * slideWidth,
      y: (y / 100) * slideHeight,
      width: (width / 100) * slideWidth,
      height: (height / 100) * slideHeight,
      mode: 'absolute',
    },
    style: {},
    zIndex: 1,
    locked: options.locked ?? false,
    visible: true,
    name: placeholderType,
    placeholderText: options.placeholderText || `Click to add ${placeholderType}`,
  };
}

// Default slide templates
export function getDefaultTemplates(): SlideTemplate[] {
  const now = new Date().toISOString();
  
  return [
    {
      id: 'title',
      name: 'Title Slide',
      layoutType: 'title',
      description: 'Large centered title with subtitle',
      aspectRatio: '16:9',
      width: 1920,
      height: 1080,
      elements: [
        createTemplateElement('title', 'title', 10, 35, 80, 15, {
          fontSize: 72,
          fontWeight: 'bold',
          textAlign: 'center',
          placeholderText: 'Click to add title',
        }),
        createTemplateElement('subtitle', 'subtitle', 15, 52, 70, 8, {
          fontSize: 28,
          fontWeight: 'normal',
          textAlign: 'center',
          placeholderText: 'Click to add subtitle',
        }),
      ],
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'title-content',
      name: 'Title and Content',
      layoutType: 'title-content',
      description: 'Title at top with content area below',
      aspectRatio: '16:9',
      width: 1920,
      height: 1080,
      elements: [
        createTemplateElement('title', 'title', 5, 5, 90, 12, {
          fontSize: 44,
          fontWeight: 'bold',
          textAlign: 'left',
          placeholderText: 'Click to add title',
        }),
        createTemplateElement('content', 'content', 5, 20, 90, 70, {
          fontSize: 24,
          placeholderText: 'Click to add content',
        }),
      ],
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'section',
      name: 'Section Header',
      layoutType: 'section',
      description: 'Section divider with large title',
      aspectRatio: '16:9',
      width: 1920,
      height: 1080,
      elements: [
        createTemplateElement('title', 'title', 10, 40, 80, 15, {
          fontSize: 56,
          fontWeight: 'bold',
          textAlign: 'left',
          placeholderText: 'Section Title',
        }),
      ],
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'two-column',
      name: 'Two Columns',
      layoutType: 'two-column',
      description: 'Title with two content columns',
      aspectRatio: '16:9',
      width: 1920,
      height: 1080,
      elements: [
        createTemplateElement('title', 'title', 5, 5, 90, 12, {
          fontSize: 44,
          fontWeight: 'bold',
          textAlign: 'left',
          placeholderText: 'Click to add title',
        }),
        createTemplateElement('left-content', 'content', 5, 20, 43, 70, {
          fontSize: 20,
          placeholderText: 'Left column content',
        }),
        createTemplateElement('right-content', 'content', 52, 20, 43, 70, {
          fontSize: 20,
          placeholderText: 'Right column content',
        }),
      ],
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'comparison',
      name: 'Comparison',
      layoutType: 'comparison',
      description: 'Compare two items side by side',
      aspectRatio: '16:9',
      width: 1920,
      height: 1080,
      elements: [
        createTemplateElement('title', 'title', 5, 5, 90, 10, {
          fontSize: 44,
          fontWeight: 'bold',
          textAlign: 'center',
          placeholderText: 'Comparison Title',
        }),
        createTemplateElement('left-title', 'subtitle', 5, 18, 43, 8, {
          fontSize: 28,
          fontWeight: 'bold',
          textAlign: 'center',
          placeholderText: 'Option A',
        }),
        createTemplateElement('right-title', 'subtitle', 52, 18, 43, 8, {
          fontSize: 28,
          fontWeight: 'bold',
          textAlign: 'center',
          placeholderText: 'Option B',
        }),
        createTemplateElement('left-content', 'content', 5, 28, 43, 62, {
          fontSize: 20,
          placeholderText: 'Left comparison content',
        }),
        createTemplateElement('right-content', 'content', 52, 28, 43, 62, {
          fontSize: 20,
          placeholderText: 'Right comparison content',
        }),
      ],
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'content-only',
      name: 'Content Only',
      layoutType: 'content-only',
      description: 'Full slide content area',
      aspectRatio: '16:9',
      width: 1920,
      height: 1080,
      elements: [
        createTemplateElement('content', 'content', 5, 5, 90, 90, {
          fontSize: 24,
          placeholderText: 'Click to add content',
        }),
      ],
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'blank',
      name: 'Blank',
      layoutType: 'blank',
      description: 'Empty slide',
      aspectRatio: '16:9',
      width: 1920,
      height: 1080,
      elements: [],
      isDefault: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

// Preset color palettes
export const PRESET_COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'default',
    name: 'Default Blue',
    primary: '#2563eb',
    secondary: '#7c3aed',
    accent: '#f59e0b',
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#0f172a',
    textSecondary: '#64748b',
    success: '#22c55e',
    warning: '#f59e0b',
    error: '#ef4444',
    chartColors: ['#2563eb', '#7c3aed', '#f59e0b', '#22c55e', '#ef4444', '#06b6d4', '#ec4899', '#84cc16'],
  },
  {
    id: 'corporate',
    name: 'Corporate',
    primary: '#1e3a5f',
    secondary: '#3d5a80',
    accent: '#ee6c4d',
    background: '#ffffff',
    surface: '#f7f9fc',
    text: '#1e3a5f',
    textSecondary: '#5c7a99',
    success: '#2a9d8f',
    warning: '#e9c46a',
    error: '#e63946',
    chartColors: ['#1e3a5f', '#3d5a80', '#ee6c4d', '#2a9d8f', '#e9c46a', '#264653', '#f4a261', '#e76f51'],
  },
  {
    id: 'modern-dark',
    name: 'Modern Dark',
    primary: '#6366f1',
    secondary: '#8b5cf6',
    accent: '#22d3ee',
    background: '#0f172a',
    surface: '#1e293b',
    text: '#f8fafc',
    textSecondary: '#94a3b8',
    success: '#34d399',
    warning: '#fbbf24',
    error: '#f87171',
    chartColors: ['#6366f1', '#8b5cf6', '#22d3ee', '#34d399', '#fbbf24', '#f87171', '#fb7185', '#a78bfa'],
  },
  {
    id: 'nature',
    name: 'Nature',
    primary: '#059669',
    secondary: '#0d9488',
    accent: '#d97706',
    background: '#fefefe',
    surface: '#f0fdf4',
    text: '#14532d',
    textSecondary: '#4d7c0f',
    success: '#22c55e',
    warning: '#eab308',
    error: '#dc2626',
    chartColors: ['#059669', '#0d9488', '#d97706', '#22c55e', '#84cc16', '#14b8a6', '#65a30d', '#16a34a'],
  },
  {
    id: 'warm',
    name: 'Warm Sunset',
    primary: '#dc2626',
    secondary: '#ea580c',
    accent: '#ca8a04',
    background: '#fffbeb',
    surface: '#fef3c7',
    text: '#78350f',
    textSecondary: '#92400e',
    success: '#65a30d',
    warning: '#d97706',
    error: '#b91c1c',
    chartColors: ['#dc2626', '#ea580c', '#ca8a04', '#f59e0b', '#fbbf24', '#ef4444', '#f97316', '#eab308'],
  },
  {
    id: 'ocean',
    name: 'Ocean',
    primary: '#0284c7',
    secondary: '#0891b2',
    accent: '#7c3aed',
    background: '#f0f9ff',
    surface: '#e0f2fe',
    text: '#0c4a6e',
    textSecondary: '#0369a1',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
    chartColors: ['#0284c7', '#0891b2', '#7c3aed', '#06b6d4', '#0ea5e9', '#38bdf8', '#22d3ee', '#67e8f9'],
  },
];

// Available fonts
export const AVAILABLE_FONTS = [
  { family: 'Inter', fallback: 'system-ui, sans-serif', category: 'sans-serif' },
  { family: 'Roboto', fallback: 'Arial, sans-serif', category: 'sans-serif' },
  { family: 'Open Sans', fallback: 'Arial, sans-serif', category: 'sans-serif' },
  { family: 'Lato', fallback: 'Arial, sans-serif', category: 'sans-serif' },
  { family: 'Montserrat', fallback: 'Arial, sans-serif', category: 'sans-serif' },
  { family: 'Poppins', fallback: 'Arial, sans-serif', category: 'sans-serif' },
  { family: 'Source Sans Pro', fallback: 'Arial, sans-serif', category: 'sans-serif' },
  { family: 'Nunito', fallback: 'Arial, sans-serif', category: 'sans-serif' },
  { family: 'Playfair Display', fallback: 'Georgia, serif', category: 'serif' },
  { family: 'Merriweather', fallback: 'Georgia, serif', category: 'serif' },
  { family: 'Lora', fallback: 'Georgia, serif', category: 'serif' },
  { family: 'PT Serif', fallback: 'Georgia, serif', category: 'serif' },
  { family: 'Fira Code', fallback: 'monospace', category: 'monospace' },
  { family: 'JetBrains Mono', fallback: 'monospace', category: 'monospace' },
];

export function createDefaultElement(
  type: ElementType,
  position: ElementPosition
): Omit<SlideElement, 'id' | 'createdAt' | 'updatedAt'> {
  const baseElement = {
    type,
    position,
    style: {},
    zIndex: 1,
    locked: false,
    visible: true,
  };

  switch (type) {
    case 'text':
      return {
        ...baseElement,
        content: {
          text: 'Click to edit text',
          fontSize: 24,
          fontWeight: 'normal',
          textAlign: 'left',
          color: '#000000',
        } as TextContent,
      };
    case 'chart':
      return {
        ...baseElement,
        content: {} as ChartContent,
      };
    case 'image':
      return {
        ...baseElement,
        content: {
          src: '',
          alt: 'Image',
          objectFit: 'contain',
        } as ImageContent,
      };
    case 'shape':
      return {
        ...baseElement,
        content: {
          shape: 'rectangle',
          fill: '#e5e7eb',
          stroke: '#9ca3af',
          strokeWidth: 1,
        } as ShapeContent,
      };
    default:
      return {
        ...baseElement,
        content: {},
      };
  }
}
