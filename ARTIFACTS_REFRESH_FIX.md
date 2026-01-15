# Artifacts Auto-Refresh Fix

**Issue**: Artifacts weren't appearing after agent created them  
**Status**: ✅ **FIXED**

---

## 🐛 **The Problem**

When the agent created charts using the `generate_chart` tool:
- ✅ Chart was saved to database
- ✅ Agent responded in chat
- ❌ Chart didn't appear in artifacts pane

**Root Cause**: ActiveThreadPane only fetched artifacts when the thread ID changed, not when new messages were sent.

---

## ✅ **The Solution**

Implemented a refresh trigger system:

1. **WorkspaceLayout** maintains a refresh counter
2. **ChatPane** calls callback after sending message
3. **ActiveThreadPane** refreshes when counter changes

---

## 🔧 **Changes Made**

### **1. ActiveThreadPane.tsx**
Added `refreshTrigger` prop:
```typescript
interface ActiveThreadPaneProps {
  threadId?: string;
  refreshTrigger?: number; // Trigger to force refresh
}

useEffect(() => {
  if (threadId) {
    fetchArtifacts();
  }
}, [threadId, refreshTrigger]); // Refresh when trigger changes
```

### **2. WorkspaceLayout.tsx**
Added refresh state and handler:
```typescript
const [artifactsRefreshTrigger, setArtifactsRefreshTrigger] = useState(0);

const handleNewMessage = () => {
  setArtifactsRefreshTrigger(prev => prev + 1);
};

// Pass to components
<ActiveThreadPane threadId={threadId} refreshTrigger={artifactsRefreshTrigger} />
<ChatPane threadId={threadId} onMessageSent={handleNewMessage} />
```

### **3. ChatPane.tsx**
Added callback prop and call:
```typescript
interface ChatPaneProps {
  threadId?: string;
  onMessageSent?: () => void;
}

const handleSend = async () => {
  // ... send message logic
  
  await fetchMessages();
  
  // Trigger artifacts refresh
  if (onMessageSent) {
    onMessageSent();
  }
};
```

---

## 📊 **How It Works**

```
User sends message
    ↓
ChatPane.handleSend()
    ↓
Message sent to backend
    ↓
Agent creates chart (saved to DB)
    ↓
ChatPane.fetchMessages() (updates chat)
    ↓
ChatPane calls onMessageSent()
    ↓
WorkspaceLayout increments refreshTrigger
    ↓
ActiveThreadPane detects trigger change
    ↓
ActiveThreadPane.fetchArtifacts()
    ↓
Chart appears! ✨
```

---

## 🧪 **Testing**

1. **Upload CSV file**
2. **Type**: "Create a bar chart of sales by region"
3. **Send message**
4. **Expected**:
   - Agent responds in chat
   - Chart appears in artifacts pane immediately
   - No manual refresh needed

---

## ✅ **Result**

Artifacts now appear automatically when the agent creates them!

**Before**: Had to refresh page or change threads  
**After**: Instant appearance in artifacts pane ✨
