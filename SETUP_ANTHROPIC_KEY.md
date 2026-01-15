# Setup Anthropic API Key

**Error**: "Master agent not initialized. Check ANTHROPIC_API_KEY."

---

## 🔑 **Quick Fix**

### **Step 1: Get Your API Key**

1. Go to: https://console.anthropic.com/
2. Sign up or log in
3. Navigate to "API Keys"
4. Click "Create Key"
5. Copy your key (starts with `sk-ant-...`)

---

### **Step 2: Add to .env File**

1. Open `backend/.env` (create if it doesn't exist)
2. Add this line:

```bash
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here
```

**Full .env example**:
```bash
# OpenAI API Configuration
OPENAI_API_KEY=YOUR_OPENAI_API_KEY

# Anthropic API Configuration (for Master Agent)
ANTHROPIC_API_KEY=sk-ant-your-actual-key-here

# Server Configuration
PORT=8000
NODE_ENV=development

# CORS Configuration
CORS_ORIGIN=http://localhost:3000

# Jupyter Configuration
JUPYTER_PORT=8889
JUPYTER_TOKEN=
PYTHON_KERNEL_NAME=narrative-kernel
EXECUTION_TIMEOUT=60000
UPLOAD_DIR=./uploads
MAX_FILE_SIZE_MB=10
```

---

### **Step 3: Restart Backend**

```bash
cd backend
npm run dev
```

**Look for this message**:
```
✅ Master Agent initialized
✅ Master Agent initialized with 1 tools
```

---

## ✅ **Verify It's Working**

1. Go to http://localhost:3000
2. Click "Launch Workspace"
3. Type a message: "Hello!"
4. You should see the agent respond!

---

## 🐛 **Troubleshooting**

### **Still getting the error?**

1. **Check .env file exists**:
   ```bash
   ls backend/.env
   ```

2. **Check key format**:
   - Should start with `sk-ant-`
   - No quotes around the key
   - No spaces

3. **Restart backend**:
   ```bash
   # Stop the server (Ctrl+C)
   npm run dev
   ```

4. **Check console output**:
   ```
   ✅ Master Agent initialized  ← Should see this
   ```

---

## 💡 **Why This Is Needed**

The new agentic system uses Claude 3.5 Sonnet (Anthropic) as the master agent. It needs an API key to:

- Understand user requests
- Plan multi-step workflows
- Use tools (analyze_data, generate_chart, etc.)
- Provide intelligent responses

---

## 🎯 **Once Set Up**

You'll be able to:
- ✅ Chat with AI assistant
- ✅ Upload CSV files
- ✅ Get data analysis
- ✅ Generate charts
- ✅ Ask follow-up questions

---

**Get your key and let's test the system!** 🚀
