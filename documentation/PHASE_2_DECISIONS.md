# Phase 2 Implementation Decisions

**Date**: November 23, 2025  
**Status**: Approved and Ready for Implementation

---

## Overview

This document captures the key technical decisions made for Phase 2 (Data Pipeline) implementation.

---

## 1. Jupyter Kernel Management

**Decision**: Use `@jupyterlab/services` with single shared kernel

**Rationale**:
- TypeScript-native library, well-maintained
- Single shared kernel simplifies MVP implementation
- Can add kernel pooling later if needed (one per session)

**Implementation Notes**:
- Kernel lifecycle: Create on server start, restart on crash
- Timeout: 60 seconds per execution (configurable)
- No memory limits for MVP (make easily configurable for future)

**Configuration**:
```typescript
const KERNEL_CONFIG = {
  EXECUTION_TIMEOUT: 60000, // 60 seconds in ms
  MEMORY_LIMIT: null,       // No limit for MVP
  RESTART_ON_CRASH: true,
};
```

---

## 2. File Upload & Storage

**Decision**: Local filesystem for MVP, design for cloud migration

**Storage Path**: `/backend/uploads/` (gitignored)

**Rationale**:
- Simple for local development
- Easy to test and debug
- Designed for future migration to cloud storage (S3, Railway volumes)

**Implementation Notes**:
- Store files with UUID filenames to avoid conflicts
- Clean up files after session ends or after 24 hours
- File size limit: 10MB for MVP
- Supported formats: CSV only (for MVP)

**File Structure**:
```
backend/
  uploads/
    {session_id}/
      {file_id}.csv
```

**Future Migration Path**:
- Abstract file storage behind interface
- Swap local filesystem for S3/cloud storage
- No changes to agent code required

---

## 3. Python Environment & Dependencies

**Decision**: Create `requirements.txt` with core data libraries

**Required Libraries**:
```
numpy>=1.24.0
pandas>=2.0.0
python-dateutil>=2.8.0
```

**Explicitly Excluded**:
- ❌ matplotlib (plotting happens in frontend with Observable Plot)
- ❌ seaborn (no server-side plotting)
- ❌ plotly (no server-side plotting)

**Rationale**:
- Keep Python environment lean
- All visualization happens in JavaScript/Observable Plot
- Reduces dependencies and potential conflicts

**Setup**:
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

---

## 4. Data Validation Strategy

**Decision**: Validate both input files and output data

**Input Validation** (before transformation):
- File exists and is readable
- CSV is well-formed
- Has at least one row of data
- Column names are valid (no special characters)
- Extract column names and sample rows for Agent 2

**Output Validation** (after transformation):
- `chart_data` variable exists and is a list
- `data_schema` variable exists and is a dict
- Required columns present in data
- Column types match contract
- No null values in required columns
- Minimum row count (at least 1 row)

---

## 5. File Inspection Tool

**Decision**: Create dedicated tool to inspect uploaded files

**Purpose**: Extract metadata before transformation to provide context for Agent 2

**Implementation**: Execute Python cell to inspect file

**Tool Output**:
```typescript
interface FileInspectionResult {
  file_id: string;
  file_path: string;
  row_count: number;
  column_names: string[];
  column_types: Record<string, string>; // inferred types
  sample_rows: any[]; // first 5 rows
  has_header: boolean;
  delimiter: string; // usually ','
}
```

**Usage**:
1. User uploads CSV
2. Backend stores file
3. File Inspector tool runs inspection cell
4. Metadata passed to Agent 2 for code generation
5. Agent 2 generates transformation code with correct column names

---

## 6. Execution Timeouts & Resource Limits

**Decision**: 60-second timeout, no memory limit for MVP

**Configuration**:
```typescript
const EXECUTION_CONFIG = {
  TIMEOUT_MS: 60000,        // 60 seconds (updated from 30s)
  MEMORY_LIMIT_MB: null,    // No limit for MVP
  MAX_RETRIES: 5,           // Error repair attempts
};
```

**Rationale**:
- 60 seconds sufficient for most data transformations
- Memory limits add complexity, defer to later phase
- Make easily configurable for future adjustments

**Future Considerations**:
- Add memory limits when deploying to production
- Consider per-user quotas
- Add monitoring for long-running executions

---

## 7. Agent 2 Output Format

**Decision**: Return raw Python code string, validate variable existence

**Output**: Single string containing Python code

**Validation Before Execution**:
```typescript
function validatePythonCode(code: string): boolean {
  return (
    code.includes('chart_data') &&
    code.includes('data_schema')
  );
}
```

**Rationale**:
- Matches current spec
- Simple to implement
- Easy to debug (can log/inspect code)
- Flexible for future enhancements

---

## 8. Test Data

**Decision**: Create sample CSV files for development and testing

**Test Files**:
1. `sales_data.csv` - Time series sales by region
2. `products.csv` - Categorical product data
3. `correlation_data.csv` - Numeric data for scatter plots

**Location**: `/backend/test_data/`

---

## 9. Frontend Integration

**Decision**: Build basic test form for full pipeline testing

**Features**:
- File upload input
- Text area for user prompt
- Badge selector (chart type, theme)
- Submit button
- Display: chart, data table, Python code (collapsible)

**Purpose**:
- End-to-end testing of Phase 2
- Visual feedback during development
- Demo for stakeholders

---

## 10. Python Code Visibility

**Decision**: Always return Python code in API response

**Response Structure**:
```typescript
{
  thread_id: string;
  chart_spec: ObservablePlotSpec;
  data: any[];
  python_code: string;  // Always included
  summary?: string;
  title: string;
}
```

**Rationale**:
- Frontend controls visibility (show/hide toggle)
- Useful for debugging
- Transparency for users
- No performance impact (code is small)

---

## Implementation Order

1. ✅ Documentation updates
2. ⏳ Python requirements.txt + sample CSV
3. ⏳ Jupyter kernel setup
4. ⏳ File upload endpoint
5. ⏳ File Inspector tool
6. ⏳ Agent 2 implementation
7. ⏳ Jupyter execution + error repair
8. ⏳ Data validation
9. ⏳ POST /thread/execute endpoint
10. ⏳ Frontend test form

---

## Success Criteria

Phase 2 is complete when:
- ✅ User can upload CSV file
- ✅ User can submit natural language prompt
- ✅ System generates Python code
- ✅ Code executes in Jupyter kernel
- ✅ Errors are automatically repaired (up to 5 attempts)
- ✅ Data is validated against contract
- ✅ Chart data is returned to frontend
- ✅ Frontend displays chart using Observable Plot

---

## Notes

- All decisions are for MVP scope
- Future enhancements noted where applicable
- Configuration values are easily changeable
- Design supports cloud deployment (Railway)
