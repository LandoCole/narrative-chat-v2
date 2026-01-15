# Chart Editing Architecture & Implementation

**Feature**: In-place chart editing with prebuilt UI controls  
**Status**: ✅ **COMPLETE**

---

## 🎯 **Architecture Decision: Hybrid Approach**

### **Primary: Prebuilt Edit Components** ✅ **CHOSEN**

**Why Prebuilt Controls?**
- ✅ **Consistent UX**: Same editing experience across all charts
- ✅ **Type-Safe**: TypeScript validation for all inputs
- ✅ **Fast**: Instant feedback, no API calls
- ✅ **Predictable**: Users know what controls to expect
- ✅ **Maintainable**: Single source of truth for edit UI
- ✅ **Accessible**: Proper form controls with labels

**Common Edit Controls**:
- Chart type (bar, line, scatter, area)
- Title and description
- X/Y axis columns
- X/Y axis labels
- Color mapping (future)

### **Secondary: Agent-Assisted Editing** 🔗

**For Complex Edits**:
- Use the reference button (🔗) to ask agent
- "Add a trend line to this chart"
- "Filter data to show only 2024"
- "Change colors to match brand palette"
- "Add annotations for key events"

**Best of Both Worlds**:
```
Simple edits → Prebuilt controls (instant)
Complex edits → Agent assistance (powerful)
```

---

## 🎨 **UI Design**

### **Artifact Card Layout**

```
┌─────────────────────────────────────┐
│  Sales by Region                    │
├─────────────────────────────────────┤
│                                     │
│  [Chart Visualization]              │
│                                     │
│                                     │
│                              [🔗][✏️]│ ← Buttons bottom-right
└─────────────────────────────────────┘
```

### **Edit Panel (Expanded)**

```
┌─────────────────────────────────────┐
│  Sales by Region                    │
├─────────────────────────────────────┤
│  [Chart Visualization]              │
│                              [🔗][✏️]│
├─────────────────────────────────────┤
│  Edit Chart          [Cancel] [Save]│
│  ┌─────────────┬─────────────┐      │
│  │ Chart Type  │ Title       │      │
│  │ [Bar ▼]     │ [Sales...]  │      │
│  ├─────────────┼─────────────┤      │
│  │ X Column    │ Y Column    │      │
│  │ [region ▼]  │ [sales ▼]   │      │
│  ├─────────────┼─────────────┤      │
│  │ X Label     │ Y Label     │      │
│  │ [Region]    │ [Sales]     │      │
│  └─────────────┴─────────────┘      │
│  Description: [Optional...]         │
│  💡 Tip: Use 🔗 for complex edits!  │
└─────────────────────────────────────┘
```

---

## 🔧 **Implementation Details**

### **Component Structure**

```typescript
ChartArtifact (Main Component)
├── State Management
│   ├── isEditing: boolean
│   └── editedSpec: ChartSpec
├── Chart Rendering
│   └── useEffect → createChart(editedSpec)
├── Action Buttons
│   ├── Reference Button (🔗)
│   └── Edit Button (✏️)
└── ChartEditPanel (Conditional)
    ├── Chart Type Selector
    ├── Title Input
    ├── X/Y Column Selectors
    ├── X/Y Label Inputs
    ├── Description Input
    └── Save/Cancel Buttons
```

### **Key Features**

#### **1. Live Preview**
```typescript
// Chart updates as user edits
useEffect(() => {
  const chart = createChart(editedSpec);
  containerRef.current.appendChild(chart);
}, [editedSpec]);
```

#### **2. Column Detection**
```typescript
// Auto-detect available columns from data
const availableColumns = spec.data.length > 0 
  ? Object.keys(spec.data[0]).filter(key => key !== 'x' && key !== 'y')
  : [];
```

#### **3. Save/Cancel**
```typescript
// Save: Update artifact in database
const handleSave = () => {
  if (onUpdate) {
    onUpdate(artifactId, editedSpec);
  }
  setIsEditing(false);
};

// Cancel: Revert to original spec
const handleCancel = () => {
  setEditedSpec(spec);
  setIsEditing(false);
};
```

---

## 📊 **Edit Controls**

### **Chart Type Selector**
- **Options**: Bar, Line, Scatter, Area
- **Effect**: Instant chart type change
- **Use Case**: "I want to see this as a line chart instead"

### **Title & Description**
- **Input**: Text fields
- **Effect**: Updates card header
- **Use Case**: "Make the title more descriptive"

### **Axis Column Selectors**
- **Options**: All columns from data
- **Effect**: Re-maps data to new columns
- **Use Case**: "Show quantity instead of sales"

### **Axis Label Inputs**
- **Input**: Text fields
- **Effect**: Updates axis labels
- **Use Case**: "Change 'sales' to 'Revenue ($)'"

---

## 🔄 **User Workflows**

### **Workflow 1: Simple Edit**
```
1. User clicks Edit button (✏️)
2. Panel expands downward
3. User changes "Bar" to "Line"
4. Chart updates instantly
5. User clicks Save
6. Panel collapses
7. Chart persists
```

### **Workflow 2: Complex Edit**
```
1. User clicks Reference button (🔗)
2. Purple badge appears in chat
3. User types: "Add a trend line and filter to 2024"
4. Agent creates new version
5. New artifact appears
```

### **Workflow 3: Cancel Edit**
```
1. User clicks Edit
2. Makes changes
3. Chart updates
4. User clicks Cancel
5. Chart reverts to original
6. Panel collapses
```

---

## 🎯 **Why This Approach Works**

### **Prebuilt Controls Handle 80% of Edits**
- Change chart type ✅
- Update title/labels ✅
- Switch columns ✅
- Adjust descriptions ✅

### **Agent Handles 20% Complex Cases**
- Add calculated fields
- Apply filters
- Add annotations
- Custom styling
- Data transformations

### **Seamless Integration**
```
User starts with simple edit controls
    ↓
Realizes they need something complex
    ↓
Clicks reference button
    ↓
Asks agent for help
    ↓
Agent creates enhanced version
```

---

## 🚀 **Future Enhancements**

### **Phase 2: Advanced Controls**
- [ ] Color picker for custom colors
- [ ] Toggle grid lines
- [ ] Adjust margins/padding
- [ ] Font size controls
- [ ] Legend position

### **Phase 3: Data Manipulation**
- [ ] Filter data inline
- [ ] Sort data
- [ ] Aggregate functions (sum, avg, etc.)
- [ ] Date range selector

### **Phase 4: AI-Assisted Edits**
- [ ] "Smart suggestions" based on data
- [ ] Auto-detect best chart type
- [ ] Accessibility recommendations
- [ ] Color scheme suggestions

---

## 💡 **Design Principles**

### **1. Progressive Disclosure**
- Start simple (just the chart)
- Reveal controls on demand (edit button)
- Hide complexity (agent for advanced)

### **2. Instant Feedback**
- Chart updates as you edit
- No "Apply" button needed
- See changes immediately

### **3. Safety Net**
- Cancel button always available
- Original spec preserved
- Can always revert

### **4. Hybrid Power**
- UI for common tasks
- Agent for complex tasks
- Best of both worlds

---

## 📝 **Technical Notes**

### **Observable Plot Integration**
```typescript
// Plot.plot() returns SVGSVGElement
// We cast to HTMLElement for DOM manipulation
const chart = createChart(spec) as HTMLElement;
containerRef.current.appendChild(chart);
```

### **State Management**
```typescript
// Two specs: original and edited
const [editedSpec, setEditedSpec] = useState<ChartSpec>(spec);

// Sync on prop change
useEffect(() => {
  setEditedSpec(spec);
}, [spec]);
```

### **Column Filtering**
```typescript
// Exclude internal 'x' and 'y' keys
const availableColumns = Object.keys(spec.data[0])
  .filter(key => key !== 'x' && key !== 'y');
```

---

## ✅ **Implementation Checklist**

✅ Edit button added to artifact card  
✅ Reference button moved to bottom-right  
✅ Edit panel component created  
✅ Chart type selector implemented  
✅ Title/description inputs added  
✅ X/Y column selectors added  
✅ X/Y label inputs added  
✅ Save/Cancel buttons functional  
✅ Live preview working  
✅ State management complete  
✅ Tip about agent assistance included  

---

## 🎉 **Result**

Users can now:
1. **Quick edits** with prebuilt controls (instant)
2. **Complex edits** by asking the agent (powerful)
3. **Live preview** their changes (interactive)
4. **Save or cancel** with confidence (safe)

**Best of both worlds: Speed + Power!** ⚡🤖
