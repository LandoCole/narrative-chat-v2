# User Workflows

## Overview

Complete end-to-end user workflows for Narrative Data Scientist MVP showing expected user actions and system responses.

---

## Workflow 1: First Time User - Create Chart

### Goal
Upload data and create first chart from natural language prompt.

### Steps

1. **User arrives at application**
   - Sees empty SpoolWindow
   - Sees InputField at bottom
   - Sees "Add Data" button

2. **User clicks "Add Data" button**
   - File picker opens
   - User selects `sales_2024.csv`
   - File uploads
   - System shows: "sales_2024.csv uploaded successfully"

3. **User types prompt in InputField**
   - Types: "Show me sales trends by region over the last year"
   - Textarea expands as user types

4. **User selects badges**
   - Clicks badge selector
   - Selects "Line Chart" badge
   - Selects "Dark Theme" badge
   - Badges appear below textarea

5. **User clicks Send button**
   - Input disabled
   - Loading spinner appears
   - System processes request (3-10 seconds)

6. **System creates Thread 1**
   - Thread appears in SpoolWindow (expanded)
   - Shows user message with badges
   - Shows AI response: "Here's your chart..."
   - Shows ChartCard with line chart
   - Chart displays sales trends by region

7. **User views chart**
   - Hovers over data points (tooltips appear)
   - Sees legend showing regions
   - Chart is interactive

### Expected Outcome
- ✅ Chart created successfully
- ✅ Data visualized correctly
- ✅ Thread saved in spool
- ✅ User can interact with chart

### Time: ~10-15 seconds

---

## Workflow 2: Edit Chart Appearance

### Goal
Customize chart appearance using edit controls.

### Steps

1. **User clicks "Edit" button on ChartCard**
   - EditDrawer slides in from right
   - Loading skeleton appears
   - System generates edit controls (1-2 seconds)
   - Controls populate drawer

2. **User sees control groups**
   - "Text & Labels" group
   - "Styling" group
   - "Display Options" group

3. **User changes chart title**
   - Clicks in "Chart Title" text field
   - Changes to "Regional Sales Performance"
   - Chart title updates live

4. **User changes line color**
   - Clicks color picker in "Styling" group
   - Selects blue color
   - Lines change color immediately

5. **User adjusts line width**
   - Drags "Line Width" slider
   - Moves from 2 to 3
   - Lines become thicker in real-time

6. **User toggles grid lines**
   - Clicks "Show Grid Lines" toggle
   - Grid lines appear on chart

7. **User clicks "Save Changes"**
   - EditDrawer closes
   - Changes persist
   - Chart remains updated

### Expected Outcome
- ✅ All changes applied live
- ✅ Changes saved to thread
- ✅ Chart remains interactive

### Time: ~30-60 seconds

---

## Workflow 3: Remix Thread

### Goal
Create variation of existing chart with modified data.

### Steps

1. **User clicks "Remix" button on Thread 1**
   - New Thread 2 created
   - Thread 2 becomes active (expanded)
   - Thread 1 minimizes
   - Input field connected to Thread 2

2. **User types modification prompt**
   - Types: "Show only West region"
   - Keeps existing badges

3. **User clicks Send**
   - System processes modification
   - Duplicates original Python code
   - Modifies code to filter West region
   - Executes in new cell

4. **System creates Thread 2 chart**
   - Shows filtered data (West region only)
   - Uses same chart type (line)
   - Uses same theme (dark)
   - Title auto-updated: "Sales Trends - West Region"

5. **User compares threads**
   - Scrolls to Thread 1 (minimized)
   - Sees thumbnail of original chart
   - Clicks to expand Thread 1
   - Both threads visible

### Expected Outcome
- ✅ New thread created
- ✅ Original thread unchanged
- ✅ Data correctly filtered
- ✅ Can view both threads

### Time: ~5-10 seconds

---

## Workflow 4: Error Recovery

### Goal
Handle error when user references non-existent column.

### Steps

1. **User types prompt with error**
   - Types: "Show sales by product category"
   - Dataset has "region" not "product"
   - Clicks Send

2. **System attempts execution**
   - Agent 2 generates Python code
   - Code references "product" column
   - Jupyter execution fails: KeyError

3. **System enters error repair loop**
   - Attempt 1: Agent 2 fixes code
     - Still fails (wrong column name)
   - Attempt 2: Agent 2 tries alternative
     - Still fails
   - Attempts 3-5: Continue trying
   - All 5 attempts fail

4. **System shows user-friendly error**
   - Error card appears in thread
   - Message: "Column 'product' not found in your dataset"
   - Shows available columns: "date, region, sales, quantity"
   - Suggests: "Try using 'region' instead of 'product'"

5. **User rephrases prompt**
   - Types: "Show sales by region"
   - Clicks Send

6. **System succeeds**
   - Chart created successfully
   - Shows sales by region

### Expected Outcome
- ✅ Error caught and repaired (or reported)
- ✅ User-friendly error message
- ✅ Actionable suggestions provided
- ✅ User can retry successfully

### Time: ~15-20 seconds (including repair attempts)

---

## Workflow 5: Multiple Charts in Session

### Goal
Create multiple different charts in same session.

### Steps

1. **User has Thread 1** (sales trends)
   - Thread 1 minimized
   - Shows thumbnail

2. **User types new prompt**
   - Types: "Compare revenue by product"
   - Selects "Bar Chart" badge
   - Clicks Send

3. **System creates Thread 2**
   - Thread 2 appears below Thread 1
   - Thread 2 expanded (active)
   - Shows bar chart

4. **User types another prompt**
   - Types: "Show correlation between price and quantity"
   - Selects "Scatter Plot" badge
   - Clicks Send

5. **System creates Thread 3**
   - Thread 3 appears below Thread 2
   - Thread 3 expanded (active)
   - Shows scatter plot

6. **User navigates threads**
   - Clicks Thread 1 to expand
   - Thread 3 minimizes
   - Thread 1 expands
   - Can view any thread by clicking

### Expected Outcome
- ✅ Multiple threads created
- ✅ Each thread independent
- ✅ Can switch between threads
- ✅ All threads preserved

### Time: ~30-45 seconds total

---

## Workflow 6: Export Notebook

### Goal
Export work as Jupyter notebook.

### Steps

1. **User has multiple threads** (3 threads with charts)

2. **User clicks export button** (in header)
   - Dropdown appears
   - Options: "Export as .ipynb" or "Export as .html"

3. **User selects "Export as .ipynb"**
   - System generates notebook
   - Includes all cells (threads)
   - Includes all code
   - Includes all outputs

4. **Browser downloads file**
   - File: `narrative_notebook_2024-11-23.ipynb`
   - User can open in Jupyter Lab

5. **User opens in Jupyter Lab**
   - Sees all 3 cells
   - Each cell has code + output
   - Charts rendered as static images

### Expected Outcome
- ✅ Notebook exported successfully
- ✅ All threads included
- ✅ Code and outputs preserved
- ✅ Can re-run in Jupyter

### Time: ~5 seconds

---

## Workflow 7: Session Recovery (Limitation)

### Goal
Understand session limitations.

### Steps

1. **User has active session** (3 threads)

2. **User refreshes browser**
   - All threads lost
   - Session cleared
   - Empty SpoolWindow

3. **User sees message**
   - "Session cleared. Upload data to start new session."
   - Explanation: "MVP does not persist sessions. Export notebook before closing."

### Expected Outcome
- ⚠️ Work lost (known limitation)
- ✅ User informed of limitation
- ✅ User knows to export before closing

### Time: Instant

---

## Workflow 8: Upload Multiple Files

### Goal
Work with multiple datasets in same session.

### Steps

1. **User clicks "Add Data"**
   - Uploads `sales_2024.csv`

2. **User clicks "Add Data" again**
   - Uploads `products.csv`

3. **User types prompt**
   - Types: "Join sales and products, show revenue by category"
   - System has access to both files

4. **Agent 2 generates code**
   - Loads both CSV files
   - Performs join operation
   - Aggregates by category

5. **Chart created**
   - Shows revenue by product category
   - Data from both files combined

### Expected Outcome
- ✅ Multiple files uploaded
- ✅ Files accessible to Python code
- ✅ Can reference multiple files in prompt

### Time: ~10-15 seconds

---

## Edge Cases

### Empty Dataset
- User uploads empty CSV
- System shows error: "Dataset is empty"
- Suggests uploading valid data

### Ambiguous Prompt
- User types: "Show data"
- Agent 1 cannot parse intent
- System asks: "What would you like to visualize?"

### Large Dataset
- User uploads 1M row CSV
- System shows warning: "Large dataset detected. Aggregating to 10,000 points."
- Chart renders with aggregated data

### Timeout
- Python execution exceeds 30 seconds
- System shows error: "Execution timeout. Try simplifying your request."

---

## User Journey Map

```
New User
   ↓
Upload Data
   ↓
Create First Chart (Workflow 1)
   ↓
Edit Chart (Workflow 2)
   ↓
Create More Charts (Workflow 5)
   ↓
Remix Chart (Workflow 3)
   ↓
Export Notebook (Workflow 6)
   ↓
Close Browser (Session Lost - Workflow 7)
```

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial user workflows
- 8 complete workflows documented
- Edge cases included
- User journey map added
