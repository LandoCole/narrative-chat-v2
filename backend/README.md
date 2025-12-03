# Narrative Backend

Multi-agent LLM pipeline for data visualization using Node.js, Express, and Vercel AI SDK.

## Phase 1: Foundation ✅

- ✅ Agent 1: Intent Parser
- ✅ Chart Type Resolver Tool (10 chart types)
- ✅ Theme Resolver Tool (5 themes)
- ✅ Data contracts (Zod schemas)
- ✅ Test endpoints

## Phase 2: Data Pipeline ✅

- ✅ Jupyter Kernel Manager (60s timeout)
- ✅ File Upload & Inspection
- ✅ Agent 2: Data Transformer
- ✅ Error Repair Loop (5 attempts)
- ✅ Data Validation
- ✅ Full execution pipeline

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```bash
cp .env.example .env
```

3. Add your OpenAI API key to `.env`:
```
OPENAI_API_KEY=your_key_here
JUPYTER_PORT=8889
JUPYTER_TOKEN=
```

4. Setup Python environment:
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m ipykernel install --user --name narrative-kernel
```

5. Start Jupyter server (in separate terminal):
```bash
cd backend
source venv/bin/activate
jupyter notebook --no-browser --port=8889
```

## Development

Start the development server:
```bash
npm run dev
```

Server runs on `http://localhost:8000`

**Important**: Make sure Jupyter server is running before starting the backend!

## Testing

Run tests:
```bash
npm test
```

## API Endpoints

### Health & Status
```
GET /health
GET /kernel/status
```

### Phase 1 Test Endpoints

**Parse Intent (Agent 1)**
```
POST /test/parse-intent
Body: {
  "user_message": "Show sales over time",
  "badges": [...]
}
```

**Resolve Chart Type**
```
POST /test/resolve-chart
Body: {
  "data_intent": "Calculate sales by month",
  "chart_type_hint": "line"
}
```

**Resolve Theme**
```
GET /test/resolve-theme/:themeName
```

**List Chart Types**
```
GET /charts
```

**List Themes**
```
GET /themes
```

### Phase 2 Endpoints

**Upload File**
```
POST /upload
Content-Type: multipart/form-data
Body: {
  file: <CSV file>,
  session_id: "session-123"
}
```

**Execute Chart Generation**
```
POST /thread/execute
Body: {
  "session_id": "session-123",
  "message": "Show sales trends by region",
  "badges": [...]
}
```

## Project Structure

```
backend/
├── src/
│   ├── agents/
│   │   ├── intentParser.ts      # Agent 1: Intent Parser
│   │   └── dataTransformer.ts   # Agent 2: Data Transformer
│   ├── tools/
│   │   ├── chartResolver.ts     # Chart Type Resolver
│   │   ├── themeResolver.ts     # Theme Resolver
│   │   └── fileInspector.ts     # File Inspector
│   ├── services/
│   │   ├── kernelManager.ts     # Jupyter Kernel Manager
│   │   ├── executionOrchestrator.ts  # Error Repair Loop
│   │   └── dataValidator.ts     # Data Validation
│   ├── routes/
│   │   ├── thread.ts            # /thread/execute endpoint
│   │   └── upload.ts            # /upload endpoint
│   ├── config/
│   │   └── upload.ts            # Multer configuration
│   ├── catalog/
│   │   ├── charts.json          # 10 chart definitions
│   │   └── themes.json          # 5 theme definitions
│   ├── schemas/
│   │   └── index.ts             # Zod schemas (Phase 1 & 2)
│   ├── tests/
│   │   └── intentParser.test.ts
│   └── index.ts                 # Express server
├── test_data/
│   ├── sales_data.csv
│   ├── products.csv
│   └── correlation_data.csv
├── requirements.txt             # Python dependencies
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Next Steps

- ✅ Phase 1: Foundation (Complete)
- ✅ Phase 2: Data Pipeline (Complete)
- ⏳ Phase 3: Chart Generation (Agent 3, Observable Plot rendering)
- ⏳ Phase 4: Editing (Agent 4)
- ⏳ Phase 5: Thread Management
- ⏳ Phase 6: Polish & Export
