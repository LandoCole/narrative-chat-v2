# Error Handling

## Overview

Comprehensive error handling strategy for Narrative Data Scientist covering all error types, recovery mechanisms, and user messaging.

---

## Error Categories

### 1. User Input Errors
- Invalid file format
- Empty dataset
- Ambiguous prompt
- Missing required data

### 2. Data Processing Errors
- Column not found
- Type mismatch
- Null values in required columns
- Data too large

### 3. Execution Errors
- Python syntax error
- Runtime error
- Import error
- Timeout

### 4. Validation Errors
- Data doesn't match contract
- Missing required columns
- Invalid data types

### 5. System Errors
- Kernel crash
- LLM timeout
- Network error
- Out of memory

---

## Error Handling Flow

```
Error Occurs
    ↓
Categorize Error
    ↓
Can Auto-Repair? ──Yes──> Repair Loop (5 attempts)
    │                           ↓
    │                      Success? ──Yes──> Continue
    │                           ↓
    │                          No
    ↓                           ↓
Generate User-Friendly Message
    ↓
Log Error Details
    ↓
Return to User
```

---

## Error Repair Loop

### Process

1. **Attempt 1**: Execute original code
   - If success → return result
   - If error → capture error context

2. **Attempt 2-5**: Repair and retry
   - Send error context to Agent 2
   - Agent 2 generates fixed code
   - Execute fixed code
   - If success → return result
   - If error → continue

3. **After 5 Attempts**: Give up
   - Generate user-friendly error
   - Provide actionable suggestions
   - Return to user

### Error Context Sent to Agent 2

```typescript
{
  original_code: string;
  error_message: string;
  error_traceback: string[];
  attempt_number: number;
  data_contract: DataContract;
  available_columns: string[];
  sample_rows: any[];
}
```

### Repair Prompt Template

```
The following Python code failed to execute:

```python
{original_code}
```

Error (Attempt {attempt_number} of 5):
{error_message}

Traceback:
{error_traceback}

Available columns in dataset: {available_columns}
Sample data: {sample_rows}
Required data contract: {data_contract}

Fix the code to:
1. Use correct column names from the dataset
2. Handle the specific error that occurred
3. Still output data matching the contract

Return ONLY the fixed Python code.
```

---

## User-Friendly Error Messages

### Template Structure

```typescript
{
  error: true,
  error_type: string,
  message: string,           // Simple, non-technical
  details: {                 // Technical details (optional)
    original_error: string,
    available_options: any[]
  },
  suggestions: string[],     // Actionable next steps
  retry_after?: number       // For rate limits
}
```

### Error Message Examples

#### Column Not Found
```json
{
  "error": true,
  "error_type": "execution_error",
  "message": "Column 'product' not found in your dataset",
  "details": {
    "available_columns": ["date", "region", "sales", "quantity"],
    "sample_row": {"date": "2024-01-01", "region": "West", "sales": 1000}
  },
  "suggestions": [
    "Use 'region' instead of 'product'",
    "Check your column names in the uploaded file",
    "Upload a dataset that includes 'product' column"
  ]
}
```

#### Type Mismatch
```json
{
  "error": true,
  "error_type": "validation_error",
  "message": "Data type mismatch: expected numbers but found text",
  "details": {
    "column": "sales",
    "expected_type": "quantitative",
    "actual_type": "string",
    "sample_values": ["$1,000", "$1,200", "$1,500"]
  },
  "suggestions": [
    "Remove currency symbols from numeric columns",
    "Ensure numeric columns contain only numbers",
    "Check for formatting issues in your data"
  ]
}
```

#### Empty Dataset
```json
{
  "error": true,
  "error_type": "validation_error",
  "message": "Your dataset is empty",
  "suggestions": [
    "Upload a file with data",
    "Check that your CSV has rows beyond the header"
  ]
}
```

#### Timeout
```json
{
  "error": true,
  "error_type": "system_error",
  "message": "Processing took too long and was stopped",
  "details": {
    "timeout": "30 seconds",
    "data_size": "1,000,000 rows"
  },
  "suggestions": [
    "Try with a smaller dataset",
    "Simplify your request",
    "Filter data to a specific time period"
  ]
}
```

#### Ambiguous Prompt
```json
{
  "error": true,
  "error_type": "agent_error",
  "message": "I couldn't understand what you want to visualize",
  "suggestions": [
    "Be more specific about what data to show",
    "Specify the chart type you want",
    "Example: 'Show sales trends over time as a line chart'"
  ]
}
```

---

## Error Recovery Strategies

### Strategy 1: Column Name Mapping

**Error**: Column 'sales_amount' not found

**Recovery**:
1. Check for similar column names (fuzzy match)
2. Suggest closest match: 'sales'
3. Auto-correct if confidence >90%

### Strategy 2: Type Conversion

**Error**: Cannot convert '$1,000' to number

**Recovery**:
1. Detect currency format
2. Add conversion code: `df['sales'] = df['sales'].str.replace('$', '').str.replace(',', '').astype(float)`
3. Retry execution

### Strategy 3: Data Aggregation

**Error**: Too many data points (>10,000)

**Recovery**:
1. Automatically aggregate data
2. Group by time period (daily → weekly)
3. Sample if aggregation not possible

### Strategy 4: Fallback Chart Type

**Error**: Cannot create requested chart type

**Recovery**:
1. Suggest alternative chart type
2. Example: Heatmap → Bar chart
3. Explain why alternative is better

---

## Frontend Error Display

### Error Card Component

```tsx
<div className="error-card">
  <div className="error-card__icon">
    <AlertCircleIcon />
  </div>
  <div className="error-card__content">
    <h3 className="error-card__title">
      {error.message}
    </h3>
    {error.details && (
      <details className="error-card__details">
        <summary>Technical Details</summary>
        <pre>{JSON.stringify(error.details, null, 2)}</pre>
      </details>
    )}
    {error.suggestions && (
      <div className="error-card__suggestions">
        <p>Try this:</p>
        <ul>
          {error.suggestions.map(s => <li key={s}>{s}</li>)}
        </ul>
      </div>
    )}
  </div>
  <button onClick={onRetry} className="error-card__retry">
    Try Again
  </button>
</div>
```

### Toast Notifications

For non-critical errors:
- File upload failed
- Network timeout
- Auto-saved draft

### Inline Validation

For input errors:
- Empty prompt
- Invalid file type
- File too large

---

## Logging Strategy

### What to Log

**Error Logs**:
- Error type and message
- Stack trace
- User session ID
- Timestamp
- Request payload
- Repair attempts

**Success Logs**:
- Chart created
- Execution time
- Data size
- Chart type

### Log Levels

- **DEBUG**: Detailed execution flow
- **INFO**: Normal operations
- **WARNING**: Recoverable errors
- **ERROR**: Failed operations
- **CRITICAL**: System failures

### Log Format

```json
{
  "timestamp": "2024-11-23T15:30:00Z",
  "level": "ERROR",
  "error_type": "execution_error",
  "session_id": "550e8400-...",
  "thread_id": "660e8400-...",
  "message": "Column 'product' not found",
  "details": {
    "available_columns": ["date", "region", "sales"],
    "attempt_number": 5,
    "repair_failed": true
  },
  "user_message": "Show sales by product"
}
```

---

## Monitoring & Alerts

### Metrics to Track

- **Error Rate**: Errors per 100 requests
- **Repair Success Rate**: % of errors auto-repaired
- **Error Types**: Distribution of error categories
- **Time to Error**: How long until error occurs

### Alert Thresholds

- Error rate >10% → Alert
- Repair success rate <80% → Alert
- Critical errors >5 per hour → Alert
- LLM timeout >5 per hour → Alert

### Alert Channels

- Email for critical errors
- Slack for warnings
- Dashboard for metrics

---

## Testing Error Scenarios

### Unit Tests

```typescript
describe('Error Handling', () => {
  test('Column not found error', async () => {
    const result = await executeThread({
      message: "Show sales by product",
      data: { columns: ["date", "region", "sales"] }
    });
    
    expect(result.error).toBe(true);
    expect(result.error_type).toBe("execution_error");
    expect(result.suggestions).toContain("Use 'region' instead");
  });
  
  test('Error repair succeeds', async () => {
    const result = await executeWithRepair({
      code: "df['wrong_column']",
      error: "KeyError: 'wrong_column'",
      available_columns: ["correct_column"]
    });
    
    expect(result.success).toBe(true);
    expect(result.attempts).toBeLessThan(5);
  });
});
```

### Integration Tests

- Test full repair loop
- Test all error types
- Test user-friendly messages
- Test logging

---

## Error Prevention

### Input Validation

- Validate file format before upload
- Check file size before processing
- Validate prompt is not empty
- Check dataset has rows

### Proactive Checks

- Check column names before generating code
- Validate data types match contract
- Check data size before execution
- Estimate execution time

### User Guidance

- Show examples of good prompts
- Suggest chart types based on data
- Warn about large datasets
- Provide data quality tips

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial error handling strategy
- Error categories defined
- Repair loop specified
- User-friendly messages designed
- Logging strategy defined
