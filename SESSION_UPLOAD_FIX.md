# Session Upload Directory Fix

**Issue**: Files were being saved to `uploads/default/` instead of `uploads/test-session-1/`

**Root Cause**: Multer processes files before `req.body` is fully populated, so `req.body.session_id` was undefined, causing it to default to "default".

---

## Fix Applied

### 1. Backend - Check Query Params First
Updated `backend/src/config/upload.ts`:
```typescript
const sessionId = req.query.session_id as string || req.body.session_id || 'default';
```

Now checks query parameters first, then body, then defaults to "default".

### 2. Frontend - Send as Query Parameter
Updated `frontend/app/test/page.tsx`:
```typescript
fetch('http://localhost:8000/upload?session_id=test-session-1', {
  method: 'POST',
  body: formData,
});
```

Sends `session_id` as a URL query parameter instead of form data.

---

## Directory Structure

**Before (incorrect):**
```
backend/uploads/
  default/                    ❌ Wrong directory
    e0fbd03f-....csv
```

**After (correct):**
```
backend/uploads/
  test-session-1/             ✅ Correct session directory
    abc123-....csv
    def456-....csv
```

---

## Console Output

You'll now see in backend logs:
```
📁 Saving file to session directory: ./uploads/test-session-1
📤 File uploaded: mydata.csv
   Session: test-session-1
   Size: 0.90 KB
```

---

## Testing

1. **Upload a file** via test page
2. **Check backend logs** - should show correct session directory
3. **Verify file location**:
   ```bash
   ls backend/uploads/test-session-1/
   ```
4. **Submit prompt** - should use the uploaded file from correct directory

---

## Files Modified

- `backend/src/config/upload.ts` - Check query params for session_id
- `frontend/app/test/page.tsx` - Send session_id as query parameter

---

## Why This Works

Multer processes the multipart form data **before** Express populates `req.body`. By sending `session_id` as a query parameter, it's available in `req.query` immediately, allowing multer to use it when determining the destination directory.
