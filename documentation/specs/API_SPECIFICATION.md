# API Specification

## Overview

This document defines all backend API endpoints for the Narrative Data Scientist platform. All endpoints follow REST conventions and use JSON for request/response bodies.

---

## Base Configuration

### Base URL
- **Development**: `http://localhost:8000`
- **Production**: `https://api.narrative.app` (or Railway URL)

### Content Type
- All requests: `application/json`
- File uploads: `multipart/form-data`

### CORS
- **Development**: Allow all origins (`*`)
- **Production**: Specific frontend domain only

### Authentication
- **MVP**: No authentication required
- **Future**: JWT bearer tokens

---

## Endpoints

### 1. POST /thread/execute

Execute a user prompt and generate a chart.

#### Request

**Headers**:
```
Content-Type: application/json
```

**Body**:
```typescript
{
  session_id: string;        // UUID of current session
  thread_id?: string;        // UUID of thread (optional, creates new if not provided)
  message: string;           // User's natural language prompt
  badges: Badge[];           // Selected badges (chart type, theme, options)
}
```

**Example**:
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "thread_id": "660e8400-e29b-41d4-a716-446655440001",
  "message": "Show me sales trends by region over the last year",
  "badges": [
    {
      "id": "badge-1",
      "type": "chart_type",
      "label": "Line Chart",
      "value": "line",
      "prompt_injection": "Create a line chart visualization.",
      "removable": true
    },
    {
      "id": "badge-2",
      "type": "theme",
      "label": "Dark Theme",
      "value": "dark",
      "prompt_injection": "Use dark theme with high contrast colors.",
      "removable": true
    }
  ]
}
```

#### Response

**Success (200)**:
```typescript
{
  thread_id: string;              // UUID of thread (new or existing)
  chart_spec: ObservablePlotSpec; // Complete chart specification
  data: any[];                    // Chart data (array of objects)
  python_code: string;            // Generated Python code (hidden by default)
  summary?: string;               // Text summary (if requested)
  title: string;                  // Auto-generated thread title
}
```

**Example**:
```json
{
  "thread_id": "660e8400-e29b-41d4-a716-446655440001",
  "chart_spec": {
    "mark": "lineY",
    "x": "x",
    "y": "y",
    "stroke": "stroke",
    "strokeWidth": 2,
    "curve": "catmull-rom",
    "title": "Sales Trends by Region (2024)",
    "style": {
      "background": "#1f1f1f",
      "color": "#e8eaed"
    }
  },
  "data": [
    {"x": "2024-01-01", "y": 1000, "stroke": "West"},
    {"x": "2024-01-02", "y": 1200, "stroke": "West"}
  ],
  "python_code": "import pandas as pd\n...",
  "title": "Sales Trends by Region"
}
```

**Error (400 - Validation Error)**:
```json
{
  "error": true,
  "error_type": "validation_error",
  "message": "Data validation failed",
  "details": {
    "errors": ["Missing required column: x", "Column 'y' has null values"]
  }
}
```

**Error (500 - Execution Error)**:
```json
{
  "error": true,
  "error_type": "execution_error",
  "message": "Column 'product' not found in dataset",
  "details": {
    "available_columns": ["date", "region", "sales"],
    "sample_rows": [{"date": "2024-01-01", "region": "West", "sales": 1000}]
  },
  "suggestions": [
    "Use 'region' instead of 'product'",
    "Check your column names",
    "Upload a dataset with 'product' column"
  ]
}
```

#### Process Flow

1. Parse user intent (Agent 1)
2. Resolve chart type (Chart Type Resolver)
3. Generate Python code (Agent 2)
4. Execute in Jupyter kernel (with error repair up to 5 attempts)
5. Validate data contract
6. Resolve theme
7. Build chart spec (Agent 3)
8. Return complete response

#### Performance
- **Expected**: 3-10 seconds
- **Timeout**: 30 seconds

---

### 2. POST /thread/remix

Duplicate an existing thread and modify it with a new prompt.

#### Request

**Headers**:
```
Content-Type: application/json
```

**Body**:
```typescript
{
  session_id: string;        // UUID of current session
  source_thread_id: string;  // UUID of thread to remix
  new_message: string;       // New prompt for modifications
  badges?: Badge[];          // Optional new badges
}
```

**Example**:
```json
{
  "session_id": "550e8400-e29b-41d4-a716-446655440000",
  "source_thread_id": "660e8400-e29b-41d4-a716-446655440001",
  "new_message": "Show only West region",
  "badges": []
}
```

#### Response

**Success (200)**:
```typescript
{
  thread_id: string;              // UUID of NEW thread
  source_thread_id: string;       // UUID of original thread
  chart_spec: ObservablePlotSpec; // New chart specification
  data: any[];                    // New chart data
  python_code: string;            // Modified Python code
  title: string;                  // Auto-generated thread title
}
```

**Example**:
```json
{
  "thread_id": "770e8400-e29b-41d4-a716-446655440002",
  "source_thread_id": "660e8400-e29b-41d4-a716-446655440001",
  "chart_spec": { /* ... */ },
  "data": [ /* filtered data */ ],
  "python_code": "import pandas as pd\n...",
  "title": "Sales Trends - West Region Only"
}
```

**Error (404)**:
```json
{
  "error": true,
  "error_type": "not_found",
  "message": "Source thread not found",
  "details": {
    "source_thread_id": "660e8400-e29b-41d4-a716-446655440001"
  }
}
```

#### Process Flow

1. Retrieve source thread's Python code and data files
2. Create new thread (new cell in notebook)
3. Parse new prompt modifications
4. Modify Python code based on new intent
5. Execute in new cell
6. Generate new chart
7. Return new thread

---

### 3. POST /thread/controls

Generate edit controls for a chart (lazy loaded).

#### Request

**Headers**:
```
Content-Type: application/json
```

**Body**:
```typescript
{
  thread_id: string;              // UUID of thread
  chart_spec: ObservablePlotSpec; // Current chart specification
}
```

**Example**:
```json
{
  "thread_id": "660e8400-e29b-41d4-a716-446655440001",
  "chart_spec": {
    "mark": "lineY",
    "strokeWidth": 2,
    "curve": "catmull-rom",
    "title": "Sales Trends by Region"
  }
}
```

#### Response

**Success (200)**:
```typescript
{
  controls: EditControl[];      // Array of control definitions
  control_groups: ControlGroup[]; // Grouped controls
}
```

**Example**:
```json
{
  "controls": [
    {
      "id": "ctrl-1",
      "type": "text",
      "key": "title",
      "label": "Chart Title",
      "value": "Sales Trends by Region",
      "placeholder": "Enter chart title"
    },
    {
      "id": "ctrl-2",
      "type": "number",
      "key": "strokeWidth",
      "label": "Line Width",
      "value": 2,
      "min": 0.5,
      "max": 10,
      "step": 0.5
    }
  ],
  "control_groups": [
    {
      "name": "Text & Labels",
      "control_ids": ["ctrl-1"]
    },
    {
      "name": "Styling",
      "control_ids": ["ctrl-2"]
    }
  ]
}
```

#### Process Flow

1. Receive chart spec
2. Call Agent 4 (Controls Generator)
3. Return control definitions

#### Performance
- **Expected**: 1-2 seconds

---

### 4. POST /thread/update-chart

Update a chart specification (after user edits).

#### Request

**Headers**:
```
Content-Type: application/json
```

**Body**:
```typescript
{
  thread_id: string;              // UUID of thread
  updated_chart_spec: ObservablePlotSpec; // Modified chart spec
}
```

**Example**:
```json
{
  "thread_id": "660e8400-e29b-41d4-a716-446655440001",
  "updated_chart_spec": {
    "mark": "lineY",
    "strokeWidth": 3,
    "curve": "linear",
    "title": "Regional Sales Performance"
  }
}
```

#### Response

**Success (200)**:
```typescript
{
  success: boolean;
  updated_spec: ObservablePlotSpec;
  updated_at: string; // ISO datetime
}
```

**Example**:
```json
{
  "success": true,
  "updated_spec": { /* ... */ },
  "updated_at": "2024-11-23T15:30:00Z"
}
```

#### Process Flow

1. Validate updated spec
2. Store in thread
3. Return confirmation

#### Performance
- **Expected**: <100ms

---

### 5. POST /upload

Upload a dataset file.

#### Request

**Headers**:
```
Content-Type: multipart/form-data
```

**Body** (form-data):
```typescript
{
  session_id: string;  // UUID of current session
  file: File;          // File object (CSV, XLSX, JSON)
}
```

**Example** (using FormData):
```javascript
const formData = new FormData();
formData.append('session_id', '550e8400-e29b-41d4-a716-446655440000');
formData.append('file', fileObject);

fetch('/upload', {
  method: 'POST',
  body: formData
});
```

#### Response

**Success (200)**:
```typescript
{
  file_id: string;      // UUID of uploaded file
  name: string;         // Original filename
  path: string;         // Server path (for kernel access)
  size: number;         // File size in bytes
  uploaded_at: string;  // ISO datetime
}
```

**Example**:
```json
{
  "file_id": "880e8400-e29b-41d4-a716-446655440003",
  "name": "sales_2024.csv",
  "path": "/data/sessions/550e8400-e29b-41d4-a716-446655440000/sales_2024.csv",
  "size": 1048576,
  "uploaded_at": "2024-11-23T15:30:00Z"
}
```

**Error (400 - Invalid File)**:
```json
{
  "error": true,
  "error_type": "validation_error",
  "message": "Invalid file format",
  "details": {
    "allowed_formats": ["csv", "xlsx", "json"],
    "received_format": "txt"
  }
}
```

**Error (413 - File Too Large)**:
```json
{
  "error": true,
  "error_type": "validation_error",
  "message": "File size exceeds limit",
  "details": {
    "max_size": "100MB",
    "received_size": "150MB"
  }
}
```

#### Process Flow

1. Validate file format (CSV, XLSX, JSON)
2. Validate file size (<100MB)
3. Save to session directory
4. Make available to Jupyter kernel
5. Return file metadata

#### Supported Formats
- **CSV**: `.csv`
- **Excel**: `.xlsx`, `.xls`
- **JSON**: `.json`

#### File Size Limits
- **Development**: 100MB
- **Production**: 50MB

---

### 6. GET /notebook/export

Export Jupyter notebook.

#### Request

**Headers**:
```
Accept: application/octet-stream
```

**Query Parameters**:
```typescript
{
  session_id: string;  // UUID of current session
  format: 'ipynb' | 'html'; // Export format
}
```

**Example**:
```
GET /notebook/export?session_id=550e8400-e29b-41d4-a716-446655440000&format=ipynb
```

#### Response

**Success (200)**:
- **Content-Type**: `application/octet-stream`
- **Content-Disposition**: `attachment; filename="notebook.ipynb"`
- **Body**: File download

**Error (404)**:
```json
{
  "error": true,
  "error_type": "not_found",
  "message": "No notebook found for this session"
}
```

#### Process Flow

1. Retrieve Jupyter notebook for session
2. Convert to requested format
3. Return as file download

#### Export Formats

**ipynb**:
- Standard Jupyter notebook format
- Includes all cells, code, and outputs
- Can be opened in Jupyter Lab/Notebook

**html**:
- Static HTML export
- Includes rendered charts and outputs
- Can be viewed in any browser

---

### 7. DELETE /thread/{thread_id}

Delete a thread.

#### Request

**Headers**:
```
Content-Type: application/json
```

**Path Parameters**:
- `thread_id`: UUID of thread to delete

**Example**:
```
DELETE /thread/660e8400-e29b-41d4-a716-446655440001
```

#### Response

**Success (200)**:
```json
{
  "success": true,
  "deleted_thread_id": "660e8400-e29b-41d4-a716-446655440001"
}
```

**Error (404)**:
```json
{
  "error": true,
  "error_type": "not_found",
  "message": "Thread not found"
}
```

#### Process Flow

1. Find thread in session
2. Remove from memory
3. Delete associated cell in notebook
4. Return confirmation

---

### 8. GET /health

Health check endpoint.

#### Request

```
GET /health
```

#### Response

**Success (200)**:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "timestamp": "2024-11-23T15:30:00Z"
}
```

---

## Error Handling

### Error Response Format

All errors follow this structure:

```typescript
{
  error: boolean;           // Always true
  error_type: string;       // Error category
  message: string;          // Human-readable error message
  details?: any;            // Additional error context
  suggestions?: string[];   // Suggested fixes
  retry_after?: number;     // Seconds to wait before retry
}
```

### Error Types

#### 1. validation_error (400)
Data validation failed.

**Example**:
```json
{
  "error": true,
  "error_type": "validation_error",
  "message": "Missing required column: x",
  "details": {
    "required_columns": ["x", "y"],
    "provided_columns": ["y", "stroke"]
  }
}
```

#### 2. execution_error (500)
Python code execution failed after 5 repair attempts.

**Example**:
```json
{
  "error": true,
  "error_type": "execution_error",
  "message": "Column 'product' not found in dataset",
  "details": {
    "available_columns": ["date", "region", "sales"],
    "error_traceback": ["KeyError: 'product'"]
  },
  "suggestions": [
    "Use 'region' instead of 'product'",
    "Upload a dataset with 'product' column"
  ]
}
```

#### 3. agent_error (500)
LLM agent failed to generate valid output.

**Example**:
```json
{
  "error": true,
  "error_type": "agent_error",
  "message": "Failed to parse user intent",
  "details": {
    "agent": "intent_parser",
    "reason": "Ambiguous prompt"
  },
  "suggestions": [
    "Be more specific about what data to analyze",
    "Specify the chart type you want"
  ]
}
```

#### 4. system_error (500)
System-level error (kernel crash, timeout, etc.).

**Example**:
```json
{
  "error": true,
  "error_type": "system_error",
  "message": "Jupyter kernel crashed",
  "details": {
    "kernel_id": "kernel-123"
  },
  "retry_after": 5
}
```

#### 5. not_found (404)
Resource not found.

**Example**:
```json
{
  "error": true,
  "error_type": "not_found",
  "message": "Thread not found",
  "details": {
    "thread_id": "660e8400-e29b-41d4-a716-446655440001"
  }
}
```

#### 6. rate_limit (429)
Too many requests.

**Example**:
```json
{
  "error": true,
  "error_type": "rate_limit",
  "message": "Too many requests",
  "retry_after": 60
}
```

---

## Rate Limiting

### MVP
- No rate limiting

### Future
- 100 requests per minute per session
- 1000 requests per hour per session

---

## Request/Response Examples

### Complete Flow Example

#### 1. Upload Dataset
```bash
curl -X POST http://localhost:8000/upload \
  -F "session_id=550e8400-e29b-41d4-a716-446655440000" \
  -F "file=@sales_2024.csv"
```

Response:
```json
{
  "file_id": "880e8400-e29b-41d4-a716-446655440003",
  "name": "sales_2024.csv",
  "path": "/data/sessions/550e8400.../sales_2024.csv",
  "size": 1048576,
  "uploaded_at": "2024-11-23T15:30:00Z"
}
```

#### 2. Create Chart
```bash
curl -X POST http://localhost:8000/thread/execute \
  -H "Content-Type: application/json" \
  -d '{
    "session_id": "550e8400-e29b-41d4-a716-446655440000",
    "message": "Show sales trends by region",
    "badges": [
      {
        "id": "badge-1",
        "type": "chart_type",
        "label": "Line Chart",
        "value": "line",
        "prompt_injection": "Create a line chart.",
        "removable": true
      }
    ]
  }'
```

Response:
```json
{
  "thread_id": "660e8400-e29b-41d4-a716-446655440001",
  "chart_spec": { /* Observable Plot spec */ },
  "data": [ /* chart data */ ],
  "python_code": "import pandas as pd\n...",
  "title": "Sales Trends by Region"
}
```

#### 3. Get Edit Controls
```bash
curl -X POST http://localhost:8000/thread/controls \
  -H "Content-Type: application/json" \
  -d '{
    "thread_id": "660e8400-e29b-41d4-a716-446655440001",
    "chart_spec": { /* current spec */ }
  }'
```

Response:
```json
{
  "controls": [ /* control definitions */ ],
  "control_groups": [ /* grouped controls */ ]
}
```

#### 4. Update Chart
```bash
curl -X POST http://localhost:8000/thread/update-chart \
  -H "Content-Type: application/json" \
  -d '{
    "thread_id": "660e8400-e29b-41d4-a716-446655440001",
    "updated_chart_spec": { /* modified spec */ }
  }'
```

Response:
```json
{
  "success": true,
  "updated_spec": { /* updated spec */ },
  "updated_at": "2024-11-23T15:35:00Z"
}
```

#### 5. Export Notebook
```bash
curl -X GET "http://localhost:8000/notebook/export?session_id=550e8400-e29b-41d4-a716-446655440000&format=ipynb" \
  -o notebook.ipynb
```

---

## WebSocket Support (Future)

### /ws/thread/{thread_id}

Real-time updates for long-running operations.

**Events**:
- `execution_started`
- `execution_progress`
- `execution_completed`
- `execution_error`

**Example**:
```javascript
const ws = new WebSocket('ws://localhost:8000/ws/thread/660e8400...');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log(data.event, data.payload);
};
```

---

## Security Considerations

### MVP
- No authentication
- CORS open for development
- File uploads sandboxed per session
- Jupyter kernels isolated per session

### Future
- JWT authentication
- API key for programmatic access
- Rate limiting per user
- File upload virus scanning
- Input sanitization for Python code
- Kernel resource limits (CPU, memory, time)

---

## Performance Targets

| Endpoint | P50 | P95 | Timeout |
|----------|-----|-----|---------|
| POST /thread/execute | 5s | 15s | 30s |
| POST /thread/remix | 5s | 15s | 30s |
| POST /thread/controls | 1s | 3s | 10s |
| POST /thread/update-chart | 50ms | 200ms | 5s |
| POST /upload | 500ms | 2s | 30s |
| GET /notebook/export | 1s | 5s | 30s |

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial API specification
- All MVP endpoints defined
- Error handling standardized
- Request/response examples provided
