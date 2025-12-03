# Jupyter Setup for Phase 2

## Problem
Jupyter server is rejecting connections due to XSRF/CSRF protection.

## Solution

### Option 1: Use Jupyter Token (Recommended)

1. **Update `.env` file** with the token from your running Jupyter server:
```bash
JUPYTER_PORT=8889
JUPYTER_TOKEN=8eb3b5cece1723e9ebfe1330efa30c3f2e226c4f80b1e5ae
```

2. **Restart backend**:
```bash
cd backend
npm run dev
```

This should now connect successfully!

---

### Option 2: Start Jupyter with Disabled Security (Alternative)

If Option 1 doesn't work, restart Jupyter with security disabled:

1. **Stop current Jupyter** (Ctrl+C in Jupyter terminal)

2. **Start Jupyter with disabled XSRF**:
```bash
cd backend
source venv/bin/activate
jupyter notebook --no-browser --port=8889 --ServerApp.disable_check_xsrf=True --ServerApp.token='' --ServerApp.password=''
```

3. **Update `.env`**:
```bash
JUPYTER_PORT=8889
JUPYTER_TOKEN=
```

4. **Restart backend**:
```bash
npm run dev
```

---

## Current Status

From your logs, Jupyter is running on port **8889** with token:
```
8eb3b5cece1723e9ebfe1330efa30c3f2e226c4f80b1e5ae
```

The kernel manager has been updated to use this token automatically.

---

## Verification

After restarting the backend, you should see:
```
✅ Jupyter kernel started: <kernel-id>
   Kernel name: narrative-kernel
   Timeout: 60000ms
✅ Jupyter kernel ready (idle)
```

Instead of:
```
❌ Failed to initialize Jupyter kernel: '_xsrf' argument missing
```
