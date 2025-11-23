# Narrative Backend

Multi-agent LLM pipeline for data visualization using Node.js, Express, and Vercel AI SDK.

## Phase 1: Foundation ✅

- ✅ Agent 1: Intent Parser
- ✅ Chart Type Resolver Tool (10 chart types)
- ✅ Theme Resolver Tool (5 themes)
- ✅ Data contracts (Zod schemas)
- ✅ Test endpoints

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
```

## Development

Start the development server:
```bash
npm run dev
```

Server runs on `http://localhost:8000`

## Testing

Run tests:
```bash
npm test
```

## API Endpoints

### Health Check
```
GET /health
```

### Test Endpoints (Phase 1)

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

## Project Structure

```
backend/
├── src/
│   ├── agents/
│   │   └── intentParser.ts      # Agent 1
│   ├── tools/
│   │   ├── chartResolver.ts     # Chart Type Resolver
│   │   └── themeResolver.ts     # Theme Resolver
│   ├── catalog/
│   │   ├── charts.json          # 10 chart definitions
│   │   └── themes.json          # 5 theme definitions
│   ├── schemas/
│   │   └── index.ts             # Zod schemas
│   ├── tests/
│   │   └── intentParser.test.ts
│   └── index.ts                 # Express server
├── package.json
├── tsconfig.json
└── vitest.config.ts
```

## Next Steps

- Phase 2: Data Pipeline (Agent 2, Jupyter execution)
- Phase 3: Chart Generation (Agent 3)
- Phase 4: Editing (Agent 4)
