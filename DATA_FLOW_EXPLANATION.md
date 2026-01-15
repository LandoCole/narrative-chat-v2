# Data Extraction & Chart Rendering - Complete Flow

**How data goes from CSV file to rendered chart**

---

## 🔄 **Complete Data Flow**

```
CSV File → Parse → Extract → Transform → Store → Fetch → Render
```

---

## 📥 **Step 1: CSV Upload & Storage**

### **User Action**
User uploads `sales.csv`:
```csv
region,product,sales,quantity
West,Widget,45000,120
East,Widget,38000,95
North,Gadget,52000,140
South,Gadget,41000,110
```

### **Backend Processing**
```typescript
// File stored at: data/uploads/{uuid}-sales.csv
// Metadata saved to database:
{
  id: "abc123",
  thread_id: "thread-456",
  filename: "sales.csv",
  filepath: "/path/to/data/uploads/abc123-sales.csv",
  mime_type: "text/csv",
  size: 1024
}
```

---

## 🤖 **Step 2: Agent Analyzes Data**

### **User Request**
```
"Create a bar chart showing sales by region"
```

### **Agent Workflow**
```typescript
// 1. Agent calls analyze_data tool
{
  file_id: "abc123"
}

// 2. Tool reads CSV and returns structure
{
  rows: 4,
  columns: ["region", "product", "sales", "quantity"],
  types: {
    region: "string",
    product: "string", 
    sales: "number",
    quantity: "number"
  }
}

// 3. Agent understands data and calls generate_chart
{
  file_id: "abc123",
  chart_type: "bar",
  x_column: "region",
  y_column: "sales",
  title: "Sales by Region"
}
```

---

## 🔧 **Step 3: Data Extraction (Backend)**

### **generateChartTool.ts**

```typescript
// 1. Load file from disk
const fileData = await this.loadFile(input.file_id);
// Returns: CSV string

// 2. Parse CSV using csv-parse
const data = parse(fileData, {
  columns: true,      // First row = column names
  skip_empty_lines: true,
  trim: true
});

// Result: Array of objects
[
  { region: "West", product: "Widget", sales: "45000", quantity: "120" },
  { region: "East", product: "Widget", sales: "38000", quantity: "95" },
  { region: "North", product: "Gadget", sales: "52000", quantity: "140" },
  { region: "South", product: "Gadget", sales: "41000", quantity: "110" }
]

// 3. Validate columns exist
const columns = Object.keys(data[0]);
// ["region", "product", "sales", "quantity"]

if (!columns.includes("region")) throw error;
if (!columns.includes("sales")) throw error;

// 4. Extract and transform data
const chartData = data.map((row: any) => ({
  x: row["region"],           // "West", "East", etc.
  y: parseNumber(row["sales"]), // 45000, 38000, etc. (as numbers)
  ...row                      // Keep all original columns
}));

// Result:
[
  { x: "West", y: 45000, region: "West", product: "Widget", sales: "45000", quantity: "120" },
  { x: "East", y: 38000, region: "East", product: "Widget", sales: "38000", quantity: "95" },
  { x: "North", y: 52000, region: "North", product: "Gadget", sales: "52000", quantity: "140" },
  { x: "South", y: 41000, region: "South", product: "Gadget", sales: "41000", quantity: "110" }
]
```

---

## 💾 **Step 4: Create Chart Specification**

### **Chart Spec Generation**

```typescript
const chartSpec = {
  type: "bar",
  data: chartData,  // Array of {x, y, ...} objects
  x: {
    column: "region",
    label: "region"
  },
  y: {
    column: "sales",
    label: "sales"
  },
  title: "Sales by Region",
  description: ""
};

// Save to database as JSON
db.saveArtifact(
  thread_id: "thread-456",
  type: "chart",
  title: "Sales by Region",
  content: chartSpec  // Stored as JSON string
);
```

### **Database Storage**

```sql
INSERT INTO artifacts (id, thread_id, type, title, content, position)
VALUES (
  'artifact-789',
  'thread-456',
  'chart',
  'Sales by Region',
  '{"type":"bar","data":[{...}],"x":{...},"y":{...}}',
  0
);
```

---

## 📡 **Step 5: Frontend Fetches Artifacts**

### **API Request**

```typescript
// ActiveThreadPane.tsx
const response = await fetch(
  `http://localhost:8000/api/threads/thread-456/artifacts`
);

const data = await response.json();
// {
//   artifacts: [
//     {
//       id: "artifact-789",
//       thread_id: "thread-456",
//       type: "chart",
//       title: "Sales by Region",
//       content: {
//         type: "bar",
//         data: [{x: "West", y: 45000, ...}, ...],
//         x: {column: "region", label: "region"},
//         y: {column: "sales", label: "sales"},
//         title: "Sales by Region"
//       }
//     }
//   ]
// }
```

---

## 🎨 **Step 6: Chart Rendering (Frontend)**

### **ChartArtifact.tsx**

```typescript
// 1. Component receives spec
<ChartArtifact spec={artifact.content} />

// 2. useEffect creates chart
useEffect(() => {
  const chart = createChart(spec);
  containerRef.current.appendChild(chart);
}, [spec]);

// 3. createChart uses Observable Plot
function createChart(spec) {
  return Plot.plot({
    marginLeft: 60,
    marginBottom: 40,
    grid: true,
    marks: [
      Plot.barY(spec.data, {
        x: spec.x.column,  // "region" → uses x values
        y: spec.y.column,  // "sales" → uses y values
        fill: '#3b82f6',   // Blue bars
        tip: true          // Interactive tooltips
      }),
      Plot.ruleY([0])      // Zero baseline
    ],
    x: { label: "region" },
    y: { label: "sales" }
  });
}
```

### **Observable Plot Processing**

```typescript
// Observable Plot internally:
// 1. Reads data array
data = [
  {x: "West", y: 45000, ...},
  {x: "East", y: 38000, ...},
  {x: "North", y: 52000, ...},
  {x: "South", y: 41000, ...}
]

// 2. Creates scales
x_scale: "West" → 0, "East" → 1, "North" → 2, "South" → 3
y_scale: 0 → 0px, 52000 → 400px (linear scale)

// 3. Generates SVG elements
<svg>
  <rect x="0" y="..." width="..." height="..." fill="#3b82f6" />   <!-- West bar -->
  <rect x="..." y="..." width="..." height="..." fill="#3b82f6" /> <!-- East bar -->
  <rect x="..." y="..." width="..." height="..." fill="#3b82f6" /> <!-- North bar -->
  <rect x="..." y="..." width="..." height="..." fill="#3b82f6" /> <!-- South bar -->
  <g class="axis">...</g>  <!-- X axis -->
  <g class="axis">...</g>  <!-- Y axis -->
</svg>

// 4. Appends to DOM
containerRef.current.appendChild(svgElement);
```

---

## 🎯 **Visual Result**

```
┌─────────────────────────────────┐
│     Sales by Region             │
├─────────────────────────────────┤
│                                 │
│  52000 ┤                        │
│        │        ███             │
│  45000 ┤  ███   ███             │
│        │  ███   ███             │
│  38000 ┤  ███   ███   ███       │
│        │  ███   ███   ███   ███ │
│      0 ┼──────────────────────  │
│        West  East North South   │
│                                 │
└─────────────────────────────────┘
```

---

## 📊 **Data Transformation Summary**

### **CSV → Parsed Array**
```
"West,Widget,45000,120"
    ↓
{region: "West", product: "Widget", sales: "45000", quantity: "120"}
```

### **Parsed Array → Chart Data**
```
{region: "West", sales: "45000"}
    ↓
{x: "West", y: 45000}
```

### **Chart Data → Visual Elements**
```
{x: "West", y: 45000}
    ↓
<rect x="0" y="100" width="50" height="300" fill="blue" />
```

---

## 🔑 **Key Technologies**

### **Backend**
- **csv-parse**: Parses CSV strings into JavaScript objects
- **Node.js fs**: Reads files from disk
- **SQLite**: Stores artifact metadata and specs

### **Frontend**
- **Observable Plot**: Declarative charting library
- **D3**: Underlying data visualization engine
- **React**: Component rendering and state management

---

## 💡 **Why This Approach?**

### **Advantages**

1. **Separation of Concerns**
   - Backend: Data extraction and transformation
   - Frontend: Visual rendering only

2. **Persistence**
   - Chart specs stored in database
   - Can be re-rendered anytime
   - Survives page refreshes

3. **Flexibility**
   - Data stays in original format
   - Can create multiple charts from same data
   - Easy to modify chart parameters

4. **Performance**
   - CSV parsed once on backend
   - Frontend receives clean data
   - Observable Plot handles optimization

---

## 🔄 **Alternative Approaches (Not Used)**

### **❌ Send Raw CSV to Frontend**
```
Problem: Large files, slow parsing in browser
```

### **❌ Generate Image on Backend**
```
Problem: Not interactive, can't resize/zoom
```

### **❌ Use Python for Charting**
```
Problem: Need to send images, lose interactivity
```

### **✅ Our Approach: Spec-Based**
```
Benefits: 
- Small payload (just spec + data)
- Interactive charts
- Responsive and scalable
- Can edit/update easily
```

---

## 🎨 **Chart Types & Data Mapping**

### **Bar Chart**
```typescript
data: [{x: "Category", y: 100}, ...]
    ↓
Plot.barY(data, {x: "x", y: "y"})
    ↓
Vertical bars
```

### **Line Chart**
```typescript
data: [{x: "2024-01", y: 100}, ...]
    ↓
Plot.lineY(data, {x: "x", y: "y"})
    ↓
Connected line with points
```

### **Scatter Plot**
```typescript
data: [{x: 25, y: 50000}, ...]
    ↓
Plot.dot(data, {x: "x", y: "y"})
    ↓
Individual points
```

---

## ✅ **Summary**

**Data Flow**:
1. CSV uploaded → Stored on disk
2. Agent requests chart → Tool loads CSV
3. CSV parsed → Array of objects
4. Data extracted → {x, y} format
5. Spec created → Saved to database
6. Frontend fetches → Receives spec + data
7. Observable Plot → Renders SVG chart
8. User sees → Interactive visualization

**Result**: Clean, interactive, persistent charts! 🎉
