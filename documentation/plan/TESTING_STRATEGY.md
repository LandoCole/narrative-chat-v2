# Testing Strategy

## Overview

Comprehensive testing approach for the Narrative MVP covering unit, integration, and end-to-end tests.

---

## Testing Pyramid

```
        /\
       /E2E\        (5%) - Critical user flows
      /------\
     /  INT   \     (25%) - Agent pipeline, API
    /----------\
   /   UNIT     \   (70%) - Individual functions
  /--------------\
```

---

## Unit Tests

### Agent Tests

**Agent 1: Intent Parser**
- Input: User prompt + badges → Output: Structured intent
- Test cases:
  - Simple time series prompt
  - Categorical comparison prompt
  - Multi-dimensional prompt
  - Ambiguous prompt
  - Empty prompt (error case)

**Agent 2: Data Transformer**
- Input: Intent + contract → Output: Python code
- Test cases:
  - Simple aggregation
  - Time series with filtering
  - Grouping with multiple dimensions
  - Missing columns (error case)
  - Invalid data types (error case)

**Agent 3: Chart Spec Builder**
- Input: Data + theme → Output: Chart spec
- Test cases:
  - Each of 10 chart types
  - With/without grouping
  - Different themes
  - Invalid data schema (error case)

**Agent 4: Controls Generator**
- Input: Chart spec → Output: Controls
- Test cases:
  - lineY controls
  - barY controls
  - dot controls
  - Minimal spec
  - Complex spec

### Tool Tests

**Chart Type Resolver**
- Test all 10 chart types can be matched
- Test confidence scores
- Test hint override logic

**Theme Resolver**
- Test all 5 themes return correctly
- Test chart-specific overrides

**Data Validator**
- Test required column checks
- Test type matching
- Test null value detection
- Test row count validation

---

## Integration Tests

### Agent Pipeline
- Test full flow: User input → Chart spec
- Test error repair loop
- Test validation failures
- Test theme application

### API Endpoints
- POST /thread/execute: Full chart creation
- POST /thread/remix: Thread duplication
- POST /thread/controls: Control generation
- POST /upload: File upload
- GET /notebook/export: Export functionality

### Jupyter Execution
- Test code execution
- Test error capture
- Test variable extraction
- Test kernel restart

---

## End-to-End Tests

### Critical User Flows

**Flow 1: Create First Chart**
1. Upload CSV file
2. Enter prompt: "Show sales trends by region"
3. Select Line Chart badge
4. Click Send
5. Verify chart renders
6. Verify data is correct

**Flow 2: Edit Chart**
1. Click Edit on chart
2. Change title
3. Change line color
4. Verify live updates
5. Click Save
6. Verify changes persist

**Flow 3: Remix Thread**
1. Click Remix on existing thread
2. Enter new prompt: "Show only West region"
3. Verify new thread created
4. Verify filtered data
5. Verify original thread unchanged

**Flow 4: Error Recovery**
1. Enter prompt with invalid column name
2. Verify error repair attempts
3. Verify user-friendly error message
4. Rephrase prompt
5. Verify success

---

## Test Data

### Sample Datasets
- `sales_2024.csv`: Time series sales data
- `products.csv`: Categorical product data
- `customers.csv`: Customer demographics
- `empty.csv`: Empty file (error case)
- `malformed.csv`: Invalid format (error case)

### Test Prompts
- "Show sales over time"
- "Compare revenue by product"
- "Show correlation between price and sales"
- "Create a heatmap of sales by day and hour"
- "Invalid prompt with no data intent" (error case)

---

## Performance Tests

### Benchmarks
- Agent 1 response: <1s
- Agent 2 code generation: <2s
- Jupyter execution: <5s
- Agent 3 chart spec: <2s
- Agent 4 controls: <2s
- Total flow: <10s

### Load Tests
- 10 concurrent users
- 100 requests per minute
- Sustained for 5 minutes

---

## Test Automation

### CI/CD Pipeline
```yaml
on: [push, pull_request]
jobs:
  test:
    - Run unit tests
    - Run integration tests
    - Run E2E tests (on main branch only)
    - Generate coverage report
    - Fail if coverage <80%
```

### Test Commands
```bash
# Unit tests
npm test                    # Frontend
pytest tests/unit/          # Backend

# Integration tests
pytest tests/integration/

# E2E tests
npm run test:e2e

# All tests
npm run test:all
```

---

## Manual Testing Checklist

### Before Each Release
- [ ] All 10 chart types render correctly
- [ ] All 5 themes apply correctly
- [ ] Edit controls work for each chart type
- [ ] Remix creates duplicate thread
- [ ] Error messages are user-friendly
- [ ] File upload works (CSV, XLSX, JSON)
- [ ] Notebook export works (ipynb, html)
- [ ] Responsive design works (desktop, tablet, mobile)
- [ ] No console errors
- [ ] No memory leaks

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial testing strategy
- Unit, integration, E2E tests defined
- Performance benchmarks set
