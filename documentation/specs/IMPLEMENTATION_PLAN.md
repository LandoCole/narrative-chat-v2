# Narrative Data Scientist - Implementation Plan

## Executive Summary

Narrative is a chat-based data analysis platform using a multi-agent LLM architecture with contract-based data transformations to ensure reliable chart generation. Users interact through natural language, and the system generates Observable Plot visualizations with dynamic edit controls.

---

## 1. Architecture Overview

### Multi-Agent Pipeline

```
User Input → Agent 1 (Intent Parser) → Chart Type Resolver Tool → 
Agent 2 (Python Code Generator) → Jupyter Execution → Validation → 
Theme Resolver Tool → Agent 3 (Chart Builder) → Frontend Render →
[User clicks Edit] → Agent 4 (Controls Generator)
```

### Key Principles
- **Contract-First**: Chart type defines required data structure
- **Agent Separation**: Single responsibility per agent
- **Validation Layer**: Data validated before chart building
- **Error Resilience**: 5 automatic repair attempts
- **Lazy Loading**: Edit controls generated on-demand

---

## 2. Technology Stack

### Backend
- FastAPI (Python 3.10+)
- **Vercel AI SDK** (for LLM orchestration and tool calling)
- OpenAI GPT-4o (multi-agent)
- Jupyter Kernel (jupyter-client)
- pandas, numpy
- Local files (dev) / S3 (prod)

### Frontend
- Next.js 16 (React 19)
- **Vercel AI SDK** (@ai-sdk/openai, ai)
- @observablehq/plot
- Zustand (state management)
- TailwindCSS (black/white/gray only)
- Radix UI + Lucide icons

### Why Vercel AI SDK?
- **Unified API**: Consistent interface for multiple LLM providers
- **Tool Calling**: Built-in support for function/tool calling (perfect for our Chart Resolver and Theme Resolver tools)
- **Streaming**: Native streaming support for real-time responses
- **Type Safety**: Full TypeScript support
- **Error Handling**: Robust retry and error handling
- **Multi-Agent**: Easy to orchestrate multiple agent calls
- **Framework Agnostic**: Works with both FastAPI (Python) and Next.js (TypeScript)

---

## 3. Data Model

### Hierarchy (MVP: Single Spool Only)
```
Project
  └── Spool (1 Jupyter notebook, 1 kernel)
      └── Thread 1 (Cell 1)
          ├── Messages (user/AI)
          ├── Chart Card
          └── Python Code (hidden)
      └── Thread 2 (Cell 2)
      └── Thread 3 (Cell 3)
```

### Key Entities

**Thread**
- id, spool_id, title, summary
- messages[], chart_card, python_code
- cell_number, is_minimized

**ChartCard**
- chart_spec (Observable Plot JSON)
- data[] (from Python)
- edit_controls[] (lazy loaded)
- is_edit_drawer_open

**Badge**
- type: chart_type | theme | option
- value, label, prompt_injection
- removable: boolean

---

## 4. Agent Specifications

### Agent 1: Intent Parser & Router

**Input**: User text + badges

**Output**:
```json
{
  "data_intent": "Calculate total sales by region over 12 months",
  "chart_type_hint": "line",
  "theme": "dark",
  "x_axis_intent": "time/date",
  "y_axis_intent": "sales amount",
  "grouping_intent": "by region",
  "options": {"include_summary": true}
}
```

**System Prompt**: Parse user request, extract data intent, chart hint, theme, axis intents, grouping, options. Return JSON only.

**AI SDK Implementation**:
```typescript
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';

const result = await generateObject({
  model: openai('gpt-4o'),
  schema: intentSchema, // Zod schema for structured output
  system: systemPrompt,
  prompt: userMessage + badgeInjections
});
```

---

### Chart Type Resolver Tool (Embedded LLM)

**Input**: data_intent, chart_type_hint, x_axis_intent, y_axis_intent

**Process**: Semantic search through 10 chart catalog, match intent to chart type

**AI SDK Implementation**:
```typescript
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';

const result = await generateObject({
  model: openai('gpt-4o'),
  schema: chartTypeSchema, // Zod schema for chart contract
  system: `You are a chart type resolver. Match user intent to one of these charts: ${chartCatalog}`,
  prompt: `Data intent: ${data_intent}\nChart hint: ${chart_type_hint}\nReturn the best matching chart with full contract.`
});
```

**Output**:
```json
{
  "chart_type": "lineY",
  "chart_name": "Time Series Line Chart",
  "data_contract": {
    "required_columns": {"x": "temporal", "y": "quantitative"},
    "optional_columns": {"stroke": "categorical"},
    "column_descriptions": {...}
  },
  "example_data": [...],
  "demo_code": "Plot.lineY(data, {x: 'x', y: 'y', stroke: 'stroke'})"
}
```

---

### Agent 2: Data Transformation Planner

**Input**: data_intent, data_contract, available_files, example_data

**Output**: Python code (string)

**Requirements**:
- Load data from files
- Transform per data_intent
- Map user columns to contract columns (x, y, stroke, etc.)
- Output `chart_data` (list of dicts)
- Output `data_schema` (dict of types)
- Include all imports
- Self-contained (no cell references)

**System Prompt**: Generate Python code that outputs data matching contract. Use generic column names (x, y, stroke). Return code only.

**AI SDK Implementation**:
```typescript
import { generateText } from 'ai';
import { openai } from '@ai-sdk/openai';

const result = await generateText({
  model: openai('gpt-4o'),
  system: dataTransformSystemPrompt,
  prompt: `
    Data intent: ${data_intent}
    Data contract: ${JSON.stringify(data_contract)}
    Available files: ${JSON.stringify(available_files)}
    Example output: ${JSON.stringify(example_data)}
    
    Generate Python code that outputs chart_data and data_schema.
  `
});

const pythonCode = result.text;
```

---

### Jupyter Execution + Error Repair

**Process**:
1. Execute code in new cell
2. If error → send to Agent 2 with context
3. Retry up to 5 times
4. After 5 failures → user-friendly error

**Error Context**:
- original_code, error_message, traceback
- attempt_number, data_contract
- available_columns, sample_rows

---

### Data Contract Validation

**Checks**:
- Required columns present
- Column types match contract
- No nulls in required columns
- Minimum 1 row
- Type consistency across rows

**Output**: {valid: boolean, errors: [], warnings: []}

---

### Theme Template Resolver Tool

**Input**: chart_type, theme

**Output**:
```json
{
  "theme_name": "dark",
  "colors": {
    "primary": "#8ab4f8",
    "background": "#1f1f1f",
    "text": "#e8eaed",
    "grid": "#3c4043"
  },
  "typography": {"fontSize": 12, "fontFamily": "Inter"},
  "chart_specific": {"strokeWidth": 2, "curve": "catmull-rom"}
}
```

**5 Themes**: light, dark, natural, academic, greyscale

---

### Agent 3: Chart Spec Builder

**Input**: chart_data, data_schema, chart_type, demo_code, theme_template, user_intent

**Output**: Observable Plot spec (JSON)

**System Prompt**: Generate Observable Plot spec using demo_code as reference. Apply theme colors. Generate title from user_intent. Include labels, legends, tooltips. Return JSON only.

**AI SDK Implementation**:
```typescript
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';

const result = await generateObject({
  model: openai('gpt-4o'),
  schema: chartSpecSchema, // Zod schema for Observable Plot spec
  system: chartBuilderSystemPrompt,
  prompt: `
    Chart type: ${chart_type}
    Demo code: ${demo_code}
    Theme: ${JSON.stringify(theme_template)}
    Data schema: ${JSON.stringify(data_schema)}
    User intent: ${user_intent}
    
    Generate a complete Observable Plot specification.
  `
});

const chartSpec = result.object;
```

---

### Agent 4: Edit Controls Generator (Lazy)

**Trigger**: User clicks "Edit" button

**Input**: chart_spec, chart_type, theme

**Output**: 
```json
{
  "controls": [
    {"type": "text", "key": "title", "label": "Chart Title", "value": "..."},
    {"type": "color", "key": "style.background", "label": "Background", "value": "#1f1f1f"},
    {"type": "number", "key": "strokeWidth", "label": "Line Width", "value": 2, "min": 1, "max": 10},
    {"type": "select", "key": "curve", "label": "Line Style", "options": [...], "value": "catmull-rom"},
    {"type": "toggle", "key": "y.grid", "label": "Show Grid", "value": true}
  ],
  "control_groups": [...]
}
```

**System Prompt**: Analyze chart_spec, generate edit controls for text, colors, numbers, selects, toggles. Group related controls. Return JSON only.

**AI SDK Implementation**:
```typescript
import { generateObject } from 'ai';
import { openai } from '@ai-sdk/openai';

const result = await generateObject({
  model: openai('gpt-4o'),
  schema: editControlsSchema, // Zod schema for control definitions
  system: controlsGeneratorSystemPrompt,
  prompt: `
    Chart spec: ${JSON.stringify(chart_spec)}
    Chart type: ${chart_type}
    
    Analyze this chart and generate appropriate edit controls.
  `
});

const editControls = result.object;
```

---

## 5. Chart Catalog (10 Core Charts)

### 1. lineY - Time Series Line
- **Use**: Trends over time
- **Contract**: x (temporal), y (quantitative), stroke (categorical, optional)
- **Demo**: `Plot.lineY(data, {x: 'x', y: 'y', stroke: 'stroke', curve: 'catmull-rom'})`

### 2. barY - Vertical Bar
- **Use**: Categorical comparisons
- **Contract**: x (categorical), y (quantitative), fill (categorical, optional)
- **Demo**: `Plot.barY(data, {x: 'x', y: 'y', fill: 'fill'})`

### 3. barX - Horizontal Bar
- **Use**: Long category names, rankings
- **Contract**: y (categorical), x (quantitative), fill (categorical, optional)
- **Demo**: `Plot.barX(data, {y: 'y', x: 'x', fill: 'fill', sort: {y: 'x', reverse: true}})`

### 4. dot - Scatter Plot
- **Use**: Correlations, distributions
- **Contract**: x (quantitative), y (quantitative), fill (categorical, optional), r (quantitative, optional)
- **Demo**: `Plot.dot(data, {x: 'x', y: 'y', fill: 'fill', r: 'r'})`

### 5. areaY - Area Chart
- **Use**: Cumulative trends, stacked comparisons
- **Contract**: x (temporal), y (quantitative), fill (categorical, optional)
- **Demo**: `Plot.areaY(data, {x: 'x', y: 'y', fill: 'fill', curve: 'catmull-rom'})`

### 6. cell - Heatmap
- **Use**: Correlation matrices, density
- **Contract**: x (categorical), y (categorical), fill (quantitative)
- **Demo**: `Plot.cell(data, {x: 'x', y: 'y', fill: 'fill'})`

### 7. boxY - Box Plot
- **Use**: Distribution analysis, outliers
- **Contract**: x (categorical), y (quantitative)
- **Demo**: `Plot.boxY(data, {x: 'x', y: 'y'})`

### 8. ruleY - Reference Line
- **Use**: Thresholds, targets, baselines
- **Contract**: y (quantitative), stroke (categorical, optional)
- **Demo**: `Plot.ruleY([value], {stroke: 'red', strokeDasharray: '4,4'})`

### 9. text - Annotations
- **Use**: Labels, callouts
- **Contract**: x (any), y (any), text (string)
- **Demo**: `Plot.text(data, {x: 'x', y: 'y', text: 'text'})`

### 10. frame - Borders
- **Use**: Chart boundaries, backgrounds
- **Contract**: None (styling only)
- **Demo**: `Plot.frame({stroke: 'black'})`

---

## 6. Backend Implementation

### File Structure
```
backend/
  agents/
    __init__.py
    intent_parser.py        # Agent 1
    data_transformer.py     # Agent 2
    chart_builder.py        # Agent 3
    controls_generator.py   # Agent 4
  tools/
    __init__.py
    chart_resolver.py       # Chart Type Resolver
    theme_resolver.py       # Theme Template Resolver
  catalog/
    __init__.py
    charts.json            # 10 chart definitions
    themes.json            # 5 theme definitions
  validation/
    __init__.py
    contract_validator.py
  main.py
  kernel_manager.py
  schemas.py
  llm_router.py
```

### API Endpoints

**POST /thread/execute**
- Input: {session_id, thread_id, message, badges}
- Process: Full agent pipeline
- Output: {thread_id, chart_spec, data, python_code, summary}

**POST /thread/remix**
- Input: {session_id, source_thread_id, new_message}
- Process: Duplicate cell, re-execute with modifications
- Output: {new_thread_id, chart_spec, data, python_code}

**POST /thread/controls**
- Input: {thread_id, chart_spec}
- Process: Agent 4 generates controls
- Output: {controls, control_groups}

**POST /thread/update-chart**
- Input: {thread_id, updated_chart_spec}
- Process: Re-render chart with new spec
- Output: {success, updated_spec}

**POST /upload**
- Input: {session_id, file}
- Process: Save file, make available to kernel
- Output: {file_id, name, path}

**GET /notebook/export**
- Input: {session_id, format: 'ipynb' | 'html'}
- Process: Export Jupyter notebook
- Output: File download

---

## 7. Frontend Implementation

### File Structure
```
frontend/
  app/
    page.tsx                 # Main spool view
    layout.tsx
    globals.css
  components/
    SpoolWindow.tsx          # Container for threads
    Thread.tsx               # Thread component (minimized/expanded)
    ChartCard.tsx            # Chart display + actions
    EditDrawer.tsx           # Right-side edit panel
    InputField.tsx           # Bottom input + badges
    BadgeSelector.tsx        # Chart type/theme/option badges
    MessageBubble.tsx        # User/AI messages
  store/
    useSpoolStore.ts         # Zustand store
  lib/
    api.ts                   # Backend API calls
    chartRenderer.ts         # Observable Plot wrapper
  types/
    index.ts                 # TypeScript interfaces
```

### State Management (Zustand)

```typescript
interface SpoolStore {
  // State
  threads: Thread[];
  activeThreadId: string | null;
  inputValue: string;
  selectedBadges: Badge[];
  isLoading: boolean;
  
  // Actions
  addThread: (thread: Thread) => void;
  updateThread: (id: string, updates: Partial<Thread>) => void;
  setActiveThread: (id: string) => void;
  minimizeThread: (id: string) => void;
  expandThread: (id: string) => void;
  addMessage: (threadId: string, message: Message) => void;
  updateChartSpec: (threadId: string, spec: ObservablePlotSpec) => void;
  addBadge: (badge: Badge) => void;
  removeBadge: (badgeId: string) => void;
  sendMessage: () => Promise<void>;
  remixThread: (threadId: string) => Promise<void>;
  loadEditControls: (threadId: string) => Promise<void>;
}
```

### UI Components

**SpoolWindow**
- Displays all threads vertically
- Handles scroll behavior
- Manages active thread focus

**Thread** (Minimized)
- Shows title + summary
- Shows last chart thumbnail
- Click to expand

**Thread** (Expanded)
- Shows all messages
- Shows chart card
- Connected to input field
- Click outside to minimize

**ChartCard**
- Renders Observable Plot
- Action buttons: Edit, Remix, Delete, Export
- Code toggle (hidden by default)
- Edit drawer (slides from right)

**EditDrawer**
- Dynamic controls based on chart
- Live preview updates
- Save/Cancel buttons
- Grouped controls (Text, Styling, Display)

**InputField**
- Multi-line textarea
- Badge display (removable)
- Add Data button
- Send button (disabled while loading)

**BadgeSelector**
- Chart type dropdown (10 options)
- Theme dropdown (5 options)
- Toggle options (Summary, Footnote)

---

## 8. User Workflows

### Workflow 1: Create First Chart

1. User types: "Show sales trends by region over the last year"
2. User selects badges: Chart Type = Line, Theme = Dark
3. User clicks Send
4. System:
   - Agent 1 parses intent
   - Chart Resolver returns lineY contract
   - Agent 2 generates Python code
   - Jupyter executes code
   - Validation passes
   - Theme Resolver returns dark theme
   - Agent 3 builds chart spec
5. Frontend renders chart in Thread 1
6. Thread 1 auto-generates title: "Sales Trends by Region"

### Workflow 2: Edit Chart

1. User clicks "Edit" on chart card
2. System:
   - Agent 4 generates controls (lazy)
   - Edit drawer slides open
3. User changes:
   - Title to "Regional Sales Performance"
   - Line color to blue
   - Adds grid lines
4. Chart updates live with each change
5. User clicks "Save"
6. Updated spec stored in thread

### Workflow 3: Remix Thread

1. User clicks "Remix" on Thread 1
2. System duplicates Thread 1 → Thread 2
3. Thread 2 becomes active
4. User types: "Show only West region"
5. System:
   - Re-executes Python with filter
   - Generates new chart
6. Thread 2 displays filtered chart

### Workflow 4: Error Recovery

1. User types: "Show sales by product"
2. System generates Python code
3. Execution fails: "Column 'product' not found"
4. System:
   - Attempt 1: Agent 2 fixes code
   - Execution fails again
   - Attempt 2: Agent 2 tries alternative
   - ... up to 5 attempts
5. If still failing:
   - User sees: "Column 'product' not found. Available columns: date, region, revenue. Please clarify."
6. User rephrases: "Show sales by region"
7. System succeeds

---

## 9. Implementation Phases

### Phase 1: Foundation (Week 1-2)
- [ ] Set up project structure
- [ ] Install dependencies (Observable Plot, Zustand)
- [ ] Create chart catalog (10 charts + contracts)
- [ ] Create theme catalog (5 themes)
- [ ] Build Agent 1 (Intent Parser)
- [ ] Build Chart Type Resolver tool
- [ ] Test: User input → parsed intent → chart type match

### Phase 2: Data Pipeline (Week 3-4)
- [ ] Build Agent 2 (Data Transformer)
- [ ] Implement Jupyter execution
- [ ] Build error repair loop
- [ ] Build validation layer
- [ ] Test: Intent → Python code → validated data

### Phase 3: Chart Generation (Week 5-6)
- [ ] Build Theme Resolver tool
- [ ] Build Agent 3 (Chart Builder)
- [ ] Create ChartCard component
- [ ] Implement Observable Plot rendering
- [ ] Test: Data → chart spec → rendered chart

### Phase 4: Editing (Week 7-8)
- [ ] Build Agent 4 (Controls Generator)
- [ ] Create EditDrawer component
- [ ] Implement live chart updates
- [ ] Implement save/cancel logic
- [ ] Test: Edit controls → chart updates

### Phase 5: Thread Management (Week 9-10)
- [ ] Build SpoolWindow component
- [ ] Implement thread minimize/expand
- [ ] Implement active thread switching
- [ ] Build InputField with badges
- [ ] Implement remix functionality
- [ ] Test: Multi-thread workflows

### Phase 6: Polish & Export (Week 11-12)
- [ ] Implement code toggle
- [ ] Build notebook export (ipynb/html)
- [ ] Add loading states
- [ ] Error messaging UI
- [ ] Responsive design
- [ ] Final testing & bug fixes

---

## 10. Testing Strategy

### Unit Tests
- Agent prompt parsing
- Data contract validation
- Chart type matching
- Theme application

### Integration Tests
- Full agent pipeline
- Jupyter execution + repair
- Chart rendering
- Edit control generation

### End-to-End Tests
- Create chart workflow
- Edit chart workflow
- Remix thread workflow
- Error recovery workflow

### Manual Testing
- All 10 chart types
- All 5 themes
- Complex data transformations
- Edge cases (empty data, nulls, etc.)

---

## 11. Future Enhancements (Post-MVP)

### Multi-Spool Support
- Database for persistence
- Multiple notebooks per project
- Spool switching

### Advanced Features
- API connections (not just file upload)
- Report builder (combine threads)
- Sharing & collaboration
- User authentication
- Custom themes
- More chart types (20+ Observable Plot marks)

### MCP Migration
- Chart Type Resolver → MCP server
- Theme Resolver → MCP server
- Reusable across projects

### Performance
- Chart spec caching
- Lazy data loading
- Kernel pooling
- S3 integration

---

## 12. Success Criteria

### MVP Complete When:
- ✅ User can upload CSV
- ✅ User can create chart via natural language
- ✅ All 10 chart types work
- ✅ All 5 themes work
- ✅ Edit controls work (live updates)
- ✅ Remix creates duplicate thread
- ✅ Error repair works (5 attempts)
- ✅ Notebook export works (ipynb)
- ✅ No code visible (unless toggled)
- ✅ Clean black/white/gray design

---

## 13. Key Design Decisions

### Why Observable Plot?
- JavaScript-based (frontend rendering)
- Declarative syntax (easy for LLM)
- Highly customizable
- Production-ready

### Why Contract-First?
- Guarantees data/chart compatibility
- Reduces errors
- Makes Python code generation reliable
- Enables validation

### Why Multi-Agent?
- Separation of concerns
- Easier debugging
- Modular (can swap agents)
- Better prompt engineering

### Why Zustand?
- Lightweight (1KB)
- Simple API
- No boilerplate
- Perfect for thread state

### Why Embedded Tools (not MCP)?
- Faster MVP development
- Less infrastructure
- Can migrate to MCP later
- Simpler deployment

---

## End of Plan

This plan provides a complete roadmap from current state to MVP. Next step: Begin Phase 1 implementation.
