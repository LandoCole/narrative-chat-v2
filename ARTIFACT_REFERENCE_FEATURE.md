# Artifact Reference Feature

**Feature**: Reference artifacts in chat to instruct the agent to make changes  
**Status**: ✅ **COMPLETE**

---

## 🎯 **What It Does**

Users can now click a reference button on any artifact to add it to their message, allowing them to ask the agent to modify or analyze that specific artifact.

---

## 🎨 **UI/UX**

### **Reference Button**
- **Location**: Top-right corner of each artifact card
- **Icon**: Link icon (🔗)
- **Style**: Ghost button, subtle, appears on hover
- **Action**: Adds artifact reference to chat input

### **Reference Badge**
- **Location**: Above chat input area
- **Color**: Purple background with purple border
- **Content**: "Referencing: [Artifact Title]"
- **Dismissible**: X button to clear reference

---

## 🔄 **User Flow**

```
1. User views chart in artifacts pane
   ↓
2. User clicks reference button (🔗)
   ↓
3. Purple badge appears in chat input
   ↓
4. User types: "Change this to a line chart"
   ↓
5. Message sent with artifact reference
   ↓
6. Agent knows which artifact to modify
   ↓
7. Reference cleared after sending
```

---

## 💬 **Example Conversations**

### **Example 1: Change Chart Type**
```
User: [Clicks reference on "Sales by Region" bar chart]
User: "Change this to a line chart"

Agent: "I'll convert the Sales by Region chart from a bar chart to a line chart..."
[Creates new line chart artifact]
```

### **Example 2: Modify Colors**
```
User: [Clicks reference on scatter plot]
User: "Make the points red instead of blue"

Agent: "I'll update the scatter plot to use red points..."
[Updates chart with new colors]
```

### **Example 3: Add Data**
```
User: [Clicks reference on existing chart]
User: "Add a trend line to this chart"

Agent: "I'll add a trend line to show the overall pattern..."
[Creates enhanced chart with trend line]
```

---

## 🔧 **Implementation Details**

### **Components Modified**

#### **1. ChartArtifact.tsx**
Added reference button and callback:
```typescript
interface ChartArtifactProps {
  spec: ChartSpec;
  artifactId?: string;
  onReference?: (artifactId: string, title: string) => void;
}

// Reference button in top-right corner
<Button
  variant="ghost"
  size="sm"
  onClick={handleReference}
  className="absolute top-4 right-4 z-10"
>
  <Link2 className="h-4 w-4" />
</Button>
```

#### **2. ActiveThreadPane.tsx**
Passes reference callback to artifacts:
```typescript
interface ActiveThreadPaneProps {
  onReferenceArtifact?: (artifactId: string, title: string) => void;
}

<ChartArtifact 
  spec={artifact.content} 
  artifactId={artifact.id}
  onReference={onReferenceArtifact}
/>
```

#### **3. WorkspaceLayout.tsx**
Manages reference state:
```typescript
const [referencedArtifact, setReferencedArtifact] = useState<{
  id: string; 
  title: string
} | null>(null);

const handleReferenceArtifact = (artifactId: string, title: string) => {
  setReferencedArtifact({ id: artifactId, title });
};
```

#### **4. ChatPane.tsx**
Displays reference badge and includes in message:
```typescript
interface ChatPaneProps {
  referencedArtifact?: { id: string; title: string } | null;
  onClearReference?: () => void;
}

// Purple badge above input
{referencedArtifact && (
  <div className="bg-purple-50 border border-purple-200">
    <Link2 className="h-4 w-4 text-purple-600" />
    <span>Referencing: <strong>{referencedArtifact.title}</strong></span>
    <Button onClick={onClearReference}>×</Button>
  </div>
)}

// Include in message
let messageText = input;
if (referencedArtifact) {
  messageText = `[Artifact: ${referencedArtifact.title} (ID: ${referencedArtifact.id})] ${messageText}`;
}
```

---

## 📊 **Data Flow**

```
User clicks reference button
    ↓
ChartArtifact.onReference(artifactId, title)
    ↓
ActiveThreadPane.onReferenceArtifact(artifactId, title)
    ↓
WorkspaceLayout.handleReferenceArtifact(artifactId, title)
    ↓
WorkspaceLayout.setReferencedArtifact({id, title})
    ↓
ChatPane receives referencedArtifact prop
    ↓
Purple badge appears
    ↓
User types message
    ↓
Message prepended with: "[Artifact: Title (ID: abc)] message"
    ↓
Sent to backend
    ↓
Reference cleared
```

---

## 🎨 **Visual Design**

### **Reference Button**
```
┌─────────────────────────────────┐
│  Sales by Region           [🔗] │ ← Button in top-right
├─────────────────────────────────┤
│                                 │
│  [Chart visualization]          │
│                                 │
└─────────────────────────────────┘
```

### **Reference Badge**
```
┌─────────────────────────────────┐
│ 🔗 Referencing: Sales by Region │ ← Purple badge
│                              [×] │
├─────────────────────────────────┤
│ [Text input area]               │
└─────────────────────────────────┘
```

---

## 🔮 **Future Enhancements**

### **Phase 2**
- [ ] Multiple artifact references
- [ ] Drag & drop artifacts into chat
- [ ] Artifact comparison ("Compare these two charts")
- [ ] Artifact history/versions

### **Phase 3**
- [ ] Inline artifact preview in chat
- [ ] Quick actions (duplicate, delete, export)
- [ ] Artifact annotations
- [ ] Collaborative artifact editing

---

## 🧪 **Testing**

### **Test Scenario 1: Basic Reference**
1. Create a bar chart
2. Click reference button
3. Purple badge appears
4. Type: "Change to line chart"
5. Send message
6. Badge clears
7. Agent creates new chart

### **Test Scenario 2: Clear Reference**
1. Click reference button
2. Badge appears
3. Click X on badge
4. Badge disappears
5. Message sent without reference

### **Test Scenario 3: Multiple References**
1. Reference chart A
2. Send message
3. Reference chart B
4. Send message
5. Each message has correct reference

---

## 📝 **Message Format**

### **Without Reference**
```
"Show me sales trends"
```

### **With Reference**
```
"[Artifact: Sales by Region (ID: artifact-789)] Change this to a line chart"
```

### **Agent Parsing**
The agent can extract:
- Artifact ID: `artifact-789`
- Artifact Title: `Sales by Region`
- User instruction: `Change this to a line chart`

---

## ✅ **Benefits**

1. **Clear Context**: Agent knows exactly which artifact to modify
2. **Better UX**: No need to describe "the chart I just created"
3. **Precise Instructions**: Reference by ID, not description
4. **Visual Feedback**: Purple badge shows active reference
5. **Easy to Use**: One click to reference

---

## 🎯 **Success Criteria**

✅ Reference button appears on all artifacts  
✅ Clicking button shows purple badge  
✅ Badge displays artifact title  
✅ Badge can be dismissed  
✅ Message includes artifact reference  
✅ Reference clears after sending  
✅ Multiple references work sequentially  

---

**Users can now easily reference artifacts to instruct the agent!** 🎉
