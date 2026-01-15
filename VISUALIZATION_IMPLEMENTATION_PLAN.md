# Data Analysis & Visualization Implementation Plan

**Goal**: Enable Master Agent to analyze data and create tables, charts, and visuals in the artifacts section.

---

## 📊 **Current State**

### **What We Have**
- ✅ Master Agent with tool-calling capability
- ✅ `analyze_data` tool (basic CSV analysis)
- ✅ File upload and storage
- ✅ ActiveThreadPane (artifacts section) - ready for content
- ✅ Chat interface with markdown rendering

### **What's Missing**
- ❌ Chart generation tool
- ❌ Table generation tool
- ❌ Artifact rendering in ActiveThreadPane
- ❌ Chart library integration (Observable Plot or similar)
- ❌ Artifact storage in database

---

## 🎯 **Implementation Plan**

### **Phase 1: Backend - Chart Generation Tool** (Priority: HIGH)

#### **1.1 Create Chart Generation Tool**

**File**: `backend/src/tools/generateChartTool.ts`

```typescript
export class GenerateChartTool extends Tool {
  name = 'generate_chart';
  description = 'Generate a chart specification from data. Supports bar, line, scatter, area, and other chart types.';
  
  definition: ToolDefinition = {
    name: 'generate_chart',
    description: this.description,
    input_schema: {
      type: 'object',
      properties: {
        file_id: {
          type: 'string',
          description: 'The ID of the data file'
        },
        chart_type: {
          type: 'string',
          enum: ['bar', 'line', 'scatter', 'area', 'pie', 'histogram'],
          description: 'Type of chart to generate'
        },
        x_column: {
          type: 'string',
          description: 'Column name for X axis'
        },
        y_column: {
          type: 'string',
          description: 'Column name for Y axis'
        },
        title: {
          type: 'string',
          description: 'Chart title'
        },
        description: {
          type: 'string',
          description: 'Chart description'
        }
      },
      required: ['file_id', 'chart_type', 'x_column', 'y_column']
    }
  };
  
  async execute(input: ChartInput): Promise<ToolResult> {
    // 1. Load and parse data file
    // 2. Extract specified columns
    // 3. Generate chart specification (Observable Plot format)
    // 4. Save artifact to database
    // 5. Return artifact ID and preview
  }
}
```

**Key Features**:
- Parse CSV data
- Extract relevant columns
- Generate Observable Plot specification
- Store artifact in database
- Return artifact metadata

#### **1.2 Create Table Generation Tool**

**File**: `backend/src/tools/generateTableTool.ts`

```typescript
export class GenerateTableTool extends Tool {
  name = 'generate_table';
  description = 'Generate a formatted table from data with optional filtering and sorting.';
  
  definition: ToolDefinition = {
    name: 'generate_table',
    description: this.description,
    input_schema: {
      type: 'object',
      properties: {
        file_id: {
          type: 'string',
          description: 'The ID of the data file'
        },
        columns: {
          type: 'array',
          items: { type: 'string' },
          description: 'Columns to include (optional, defaults to all)'
        },
        limit: {
          type: 'number',
          description: 'Number of rows to show (optional)'
        },
        title: {
          type: 'string',
          description: 'Table title'
        }
      },
      required: ['file_id']
    }
  };
  
  async execute(input: TableInput): Promise<ToolResult> {
    // 1. Load and parse data file
    // 2. Filter columns if specified
    // 3. Limit rows if specified
    // 4. Format as table data
    // 5. Save artifact to database
    // 6. Return artifact ID and preview
  }
}
```

#### **1.3 Update Database Schema**

**Add artifacts table**:

```sql
-- Add to backend/src/database/schema.sql

CREATE TABLE IF NOT EXISTS artifacts (
  id TEXT PRIMARY KEY,
  thread_id TEXT NOT NULL,
  type TEXT NOT NULL, -- 'chart', 'table', 'text'
  title TEXT,
  description TEXT,
  data TEXT NOT NULL, -- JSON string with artifact data
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (thread_id) REFERENCES threads(id) ON DELETE CASCADE
);

CREATE INDEX idx_artifacts_thread ON artifacts(thread_id);
```

**Add database methods**:

```typescript
// In backend/src/database/db.ts

saveArtifact(
  threadId: string,
  type: 'chart' | 'table' | 'text',
  title: string,
  description: string,
  data: object
): string;

getThreadArtifacts(threadId: string): Artifact[];

deleteArtifact(artifactId: string): void;
```

#### **1.4 Register Tools with Master Agent**

```typescript
// In backend/src/agents/masterAgent.ts

import { GenerateChartTool } from '../tools/generateChartTool.js';
import { GenerateTableTool } from '../tools/generateTableTool.js';

const tools = [
  new AnalyzeDataTool(fileMap),
  new GenerateChartTool(fileMap),
  new GenerateTableTool(fileMap)
];
```

---

### **Phase 2: Frontend - Artifact Rendering** (Priority: HIGH)

#### **2.1 Install Chart Library**

```bash
cd frontend
pnpm add @observablehq/plot d3
```

#### **2.2 Create Artifact Components**

**File**: `frontend/components/artifacts/ChartArtifact.tsx`

```typescript
'use client';

import { useEffect, useRef } from 'react';
import * as Plot from '@observablehq/plot';

interface ChartArtifactProps {
  data: any[];
  spec: PlotSpec;
  title?: string;
  description?: string;
}

export function ChartArtifact({ data, spec, title, description }: ChartArtifactProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (!containerRef.current) return;
    
    // Generate chart using Observable Plot
    const chart = Plot.plot({
      ...spec,
      marks: [
        // Generate marks based on spec
      ]
    });
    
    containerRef.current.appendChild(chart);
    
    return () => chart.remove();
  }, [data, spec]);
  
  return (
    <div className="border rounded-lg p-4 bg-white">
      {title && <h3 className="font-semibold mb-2">{title}</h3>}
      {description && <p className="text-sm text-muted-foreground mb-4">{description}</p>}
      <div ref={containerRef} />
    </div>
  );
}
```

**File**: `frontend/components/artifacts/TableArtifact.tsx`

```typescript
'use client';

interface TableArtifactProps {
  data: any[];
  columns: string[];
  title?: string;
}

export function TableArtifact({ data, columns, title }: TableArtifactProps) {
  return (
    <div className="border rounded-lg p-4 bg-white">
      {title && <h3 className="font-semibold mb-4">{title}</h3>}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b">
            <tr>
              {columns.map(col => (
                <th key={col} className="text-left p-2 font-medium">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i} className="border-b hover:bg-gray-50">
                {columns.map(col => (
                  <td key={col} className="p-2">
                    {row[col]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
```

#### **2.3 Update ActiveThreadPane**

**File**: `frontend/components/ActiveThreadPane.tsx`

```typescript
'use client';

import { useState, useEffect } from 'react';
import { ChartArtifact } from './artifacts/ChartArtifact';
import { TableArtifact } from './artifacts/TableArtifact';

interface Artifact {
  id: string;
  type: 'chart' | 'table' | 'text';
  title: string;
  description: string;
  data: any;
}

export function ActiveThreadPane({ threadId }: { threadId?: string }) {
  const [artifacts, setArtifacts] = useState<Artifact[]>([]);
  
  useEffect(() => {
    if (threadId) {
      fetchArtifacts();
    }
  }, [threadId]);
  
  const fetchArtifacts = async () => {
    const response = await fetch(`http://localhost:8000/api/threads/${threadId}/artifacts`);
    const data = await response.json();
    setArtifacts(data.artifacts || []);
  };
  
  return (
    <ScrollArea className="h-full">
      <div className="p-6 space-y-4">
        {artifacts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">
              No artifacts yet. Chat with the AI to create charts and tables.
            </p>
          </div>
        ) : (
          artifacts.map(artifact => (
            <div key={artifact.id}>
              {artifact.type === 'chart' && (
                <ChartArtifact {...artifact.data} />
              )}
              {artifact.type === 'table' && (
                <TableArtifact {...artifact.data} />
              )}
            </div>
          ))
        )}
      </div>
    </ScrollArea>
  );
}
```

#### **2.4 Add Backend API Endpoint**

```typescript
// In backend/src/index.ts

// Get artifacts for a thread
app.get('/api/threads/:id/artifacts', (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    
    const thread = db.getThread(id);
    if (!thread) {
      return res.status(404).json({ error: true, message: 'Thread not found' });
    }
    
    const artifacts = db.getThreadArtifacts(id);
    
    res.json({ artifacts });
  } catch (error) {
    console.error('Error fetching artifacts:', error);
    res.status(500).json({ error: true, message: 'Failed to fetch artifacts' });
  }
});
```

---

### **Phase 3: Integration & Testing** (Priority: MEDIUM)

#### **3.1 Test Flow**

1. **Upload CSV file**
2. **User**: "Show me a bar chart of sales by region"
3. **Agent**: 
   - Calls `analyze_data` to understand structure
   - Calls `generate_chart` with appropriate parameters
   - Returns confirmation message
4. **Frontend**: 
   - Fetches artifacts
   - Renders chart in ActiveThreadPane

#### **3.2 Example Conversation**

```
User: "I just uploaded sales data. Can you show me a chart?"

Agent: [Calls analyze_data tool]
"I can see your data has columns: region, product, sales, date. 
What would you like to visualize?"

User: "Show sales by region as a bar chart"

Agent: [Calls generate_chart tool]
"I've created a bar chart showing sales by region. You can see it in the artifacts panel."

[Chart appears in ActiveThreadPane]
```

---

## 🎨 **Chart Types to Support**

### **Initial Set** (Phase 1)
1. **Bar Chart** - Compare categories
2. **Line Chart** - Show trends over time
3. **Scatter Plot** - Show relationships
4. **Area Chart** - Show cumulative values
5. **Table** - Display raw data

### **Future** (Phase 2)
6. Pie Chart
7. Histogram
8. Heatmap
9. Box Plot
10. Multi-series charts

---

## 📦 **Data Flow**

```
User uploads CSV
    ↓
File stored in data/uploads/
    ↓
User: "Create a chart"
    ↓
Agent calls analyze_data (understand structure)
    ↓
Agent calls generate_chart (create visualization)
    ↓
Tool saves artifact to database
    ↓
Frontend fetches artifacts
    ↓
Chart rendered in ActiveThreadPane
```

---

## 🔧 **Technical Decisions**

### **Chart Library: Observable Plot**
**Why?**
- Modern, declarative API
- Built on D3 (powerful)
- Great for data visualization
- Responsive by default
- Good documentation

**Alternative**: Recharts (React-specific, simpler but less powerful)

### **Artifact Storage: Database**
**Why?**
- Persistent across sessions
- Easy to query and retrieve
- Can be versioned
- Supports multiple artifact types

### **Chart Specification Format**
```typescript
interface ChartSpec {
  type: 'bar' | 'line' | 'scatter' | 'area';
  data: any[];
  x: { column: string; label?: string };
  y: { column: string; label?: string };
  color?: { column: string };
  title?: string;
  description?: string;
}
```

---

## ✅ **Implementation Checklist**

### **Backend**
- [ ] Create `generateChartTool.ts`
- [ ] Create `generateTableTool.ts`
- [ ] Add artifacts table to schema
- [ ] Add database methods for artifacts
- [ ] Register tools with Master Agent
- [ ] Add `/api/threads/:id/artifacts` endpoint
- [ ] Test tool execution

### **Frontend**
- [ ] Install Observable Plot and D3
- [ ] Create `ChartArtifact.tsx` component
- [ ] Create `TableArtifact.tsx` component
- [ ] Update `ActiveThreadPane.tsx` to fetch and render artifacts
- [ ] Add artifact refresh on new messages
- [ ] Style artifacts to match design
- [ ] Test rendering

### **Integration**
- [ ] Test end-to-end flow
- [ ] Handle errors gracefully
- [ ] Add loading states
- [ ] Add empty states
- [ ] Test with various chart types
- [ ] Test with different data formats

---

## 🚀 **Quick Start (Recommended Order)**

1. **Database Schema** (15 min)
   - Add artifacts table
   - Add database methods

2. **Generate Chart Tool** (1-2 hours)
   - Basic bar chart support
   - Store in database

3. **Frontend Chart Component** (1 hour)
   - Install Observable Plot
   - Create basic ChartArtifact component

4. **Update ActiveThreadPane** (30 min)
   - Fetch artifacts
   - Render charts

5. **Test & Iterate** (1 hour)
   - Upload data
   - Request chart
   - Verify rendering

6. **Add More Chart Types** (ongoing)
   - Line, scatter, area, etc.

---

## 📊 **Expected Timeline**

- **Phase 1 (Backend)**: 2-3 hours
- **Phase 2 (Frontend)**: 2-3 hours
- **Phase 3 (Testing)**: 1-2 hours

**Total**: ~6-8 hours for basic implementation

---

## 🎯 **Success Criteria**

✅ User can upload CSV  
✅ User can request a chart via chat  
✅ Agent generates chart specification  
✅ Chart appears in artifacts pane  
✅ Chart is interactive and responsive  
✅ Multiple artifacts can coexist  
✅ Artifacts persist across sessions  

---

**Ready to start? I recommend beginning with the database schema and chart generation tool!** 🚀
