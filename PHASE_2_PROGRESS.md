# Phase 2 Implementation Progress

**Last Updated**: November 23, 2025  
**Status**: In Progress (60% Complete)

---

## ✅ Completed Components

### 1. Documentation & Setup
- ✅ `PHASE_2_DECISIONS.md` - All implementation decisions documented
- ✅ `requirements.txt` - Python dependencies (numpy, pandas, ipykernel, jupyter-client)
- ✅ Test CSV files created (sales_data.csv, products.csv, correlation_data.csv)
- ✅ `.gitignore` updated for uploads/ and venv/
- ✅ `package.json` updated with Jupyter dependencies

### 2. Core Services

#### Jupyter Kernel Manager (`src/services/kernelManager.ts`)
- ✅ Single shared kernel using `@jupyterlab/services`
- ✅ 60-second execution timeout (configurable)
- ✅ Automatic restart on crash
- ✅ Variable extraction helper
- ✅ Graceful shutdown on process exit

**Key Features:**
```typescript
- initialize(): Start kernel on server boot
- execute(code): Run Python code with timeout
- getVariable(name): Extract Python variable as JSON
- restart(): Restart kernel on failure
- shutdown(): Clean shutdown
```

#### Data Validator (`src/services/dataValidator.ts`)
- ✅ Validate chart data against contract
- ✅ Check required columns present
- ✅ Validate column types
- ✅ Check for null values
- ✅ Verify row structure consistency
- ✅ Calculate data summary (ranges, counts)
- ✅ Generate user-friendly error messages

**Validation Checks:**
1. Minimum row count
2. Required columns in schema
3. Required columns in data
4. No null values in required columns
5. Consistent row structure
6. Type validation (quantitative, temporal, categorical)
7. Data ranges for x and y axes

### 3. Tools

#### File Inspector (`src/tools/fileInspector.ts`)
- ✅ Extract CSV metadata using Python
- ✅ Get column names and types
- ✅ Extract sample rows (first 5)
- ✅ Validate file size and type
- ✅ Infer contract types from pandas types

**Output:**
```typescript
{
  file_id: string;
  file_path: string;
  row_count: number;
  column_names: string[];
  column_types: Record<string, string>;
  sample_rows: any[];
  has_header: boolean;
  delimiter: string;
}
```

### 4. Agents

#### Agent 2: Data Transformer (`src/agents/dataTransformer.ts`)
- ✅ Generate Python transformation code
- ✅ Map user columns to contract columns
- ✅ Handle data intent parsing
- ✅ Include file metadata in context
- ✅ Repair failed code (up to 5 attempts)
- ✅ Remove markdown code blocks
- ✅ Validate required variables exist

**System Prompt Features:**
- Enforces chart_data and data_schema variables
- Maps to contract column names (x, y, stroke, etc.)
- Handles type conversions (temporal, quantitative, categorical)
- Self-contained code with all imports
- Data quality checks (nulls, duplicates, sorting)

### 5. Schemas

#### Phase 2 Schemas Added (`src/schemas/index.ts`)
- ✅ `UploadedFileSchema` - File upload metadata
- ✅ `FileInspectionResultSchema` - CSV inspection results
- ✅ `DataTransformerInputSchema` - Agent 2 input
- ✅ `DataTransformerOutputSchema` - Agent 2 output
- ✅ `JupyterExecutionResultSchema` - Execution results
- ✅ `ValidationResultSchema` - Data validation results

---

## ⏳ In Progress

### File Upload Endpoint
- Need to implement `POST /upload`
- Use multer for file handling
- Store in `uploads/{session_id}/{file_id}.csv`
- Return file metadata

### Error Repair Loop
- Need to orchestrate 5-attempt repair cycle
- Extract error context from Jupyter
- Call Agent 2 repair function
- Track attempt numbers

### Main Execution Endpoint
- Need to implement `POST /thread/execute`
- Orchestrate full pipeline:
  1. Parse intent (Agent 1) ✅
  2. Resolve chart type ✅
  3. Inspect uploaded files
  4. Generate transformation code (Agent 2)
  5. Execute in Jupyter with repair loop
  6. Validate output data
  7. Return chart spec + data

---

## 🔜 Remaining Tasks

### Backend
1. **File Upload Endpoint** (`POST /upload`)
   - Multer configuration
   - File storage logic
   - Return file metadata

2. **Error Repair Orchestration**
   - Implement 5-attempt loop
   - Extract error context
   - Call repair function
   - Track attempts

3. **Main Execution Endpoint** (`POST /thread/execute`)
   - Integrate all components
   - Handle full pipeline
   - Error handling
   - Response formatting

4. **Testing**
   - Unit tests for each component
   - Integration tests for pipeline
   - Test with sample CSV files

### Frontend
5. **Test Form Component**
   - File upload input
   - Prompt text area
   - Badge selector
   - Submit button
   - Results display (chart, data, code)

6. **API Integration**
   - Update API client with new endpoints
   - Handle file uploads
   - Display results

---

## 📊 Architecture Overview

```
User Request
    ↓
[File Upload] → Store in uploads/
    ↓
[Agent 1: Intent Parser] → Parse user message + badges
    ↓
[Chart Type Resolver] → Match to chart type + contract
    ↓
[File Inspector] → Extract CSV metadata (Python cell)
    ↓
[Agent 2: Data Transformer] → Generate Python code
    ↓
[Jupyter Execution] → Run code with 60s timeout
    ↓ (if error)
[Error Repair Loop] → Fix code, retry (up to 5 attempts)
    ↓
[Data Validator] → Validate against contract
    ↓
[Response] → Return chart spec + data + Python code
```

---

## 🔧 Configuration

### Environment Variables
```bash
# Existing
OPENAI_API_KEY=...
PORT=8000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000

# Phase 2
UPLOAD_DIR=./uploads
PYTHON_KERNEL_NAME=narrative-kernel
EXECUTION_TIMEOUT=60000
MAX_FILE_SIZE_MB=10
```

### Python Environment
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m ipykernel install --user --name narrative-kernel
```

---

## 🎯 Next Session Goals

1. Implement file upload endpoint
2. Implement error repair orchestration
3. Implement main `/thread/execute` endpoint
4. Test full pipeline with sample data
5. Build frontend test form
6. End-to-end testing

---

## 📝 Notes

- Kernel manager uses singleton pattern for shared kernel
- All file paths are absolute for Jupyter execution
- Timeouts are configurable via environment variables
- Data validation happens after successful execution
- User-friendly errors generated after 5 failed attempts
- Python code always returned in response (frontend controls visibility)

---

## 🐛 Known Issues / TODOs

- [ ] Need to start Jupyter server before kernel manager initializes
- [ ] File cleanup strategy not yet implemented (24-hour TTL)
- [ ] No session management yet (using session_id from request)
- [ ] Memory limits not enforced (deferred to later phase)
- [ ] No rate limiting on API endpoints
- [ ] Need to handle concurrent requests to shared kernel

---

## 🚀 Deployment Considerations

- Local filesystem storage works for development
- For Railway deployment, consider:
  - Persistent volumes for uploads/
  - Or migrate to S3/cloud storage
  - Ensure Python environment is available
  - Jupyter kernel lifecycle management
  - Resource limits (memory, CPU)
