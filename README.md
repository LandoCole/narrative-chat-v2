# Narrative Data Scientist MVP

AI-powered data visualization platform using a multi-agent LLM architecture with contract-first design.

## 🎯 Project Status

### ✅ Phase 1: Foundation (COMPLETE)
- Backend (Node.js + Express + Vercel AI SDK)
- Agent 1: Intent Parser
- Chart Type Resolver (10 chart types)
- Theme Resolver (5 themes)
- Data contracts (Zod schemas)
- Frontend structure (Next.js + React 19)
- Basic API integration

### 🔄 Next: Phase 2 - Data Pipeline
- Agent 2: Data Transformation Planner
- Jupyter Kernel execution
- Error repair loop (5 attempts)
- Data contract validation

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- pnpm (frontend)
- npm (backend)
- OpenAI API key

### Setup

1. **Clone and navigate:**
```bash
cd narrative_chat_v2
```

2. **Backend setup:**
```bash
cd backend
npm install

# Create .env file
cp .env.example .env
# Add your OpenAI API key to .env

# Start backend
npm run dev
```

Backend runs on `http://localhost:8000`

3. **Frontend setup** (in new terminal):
```bash
cd frontend
pnpm install

# Create .env.local file
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local

# Start frontend
pnpm dev
```

Frontend runs on `http://localhost:3000`

4. **Open browser:**
Navigate to `http://localhost:3000` to see the Phase 1 status page.

## 📁 Project Structure

```
narrative_chat_v2/
├── backend/                    # Node.js + Express backend
│   ├── src/
│   │   ├── agents/            # LLM agents
│   │   │   └── intentParser.ts
│   │   ├── tools/             # Chart & Theme resolvers
│   │   ├── catalog/           # Chart & theme definitions
│   │   ├── schemas/           # Zod data contracts
│   │   └── index.ts           # Express server
│   └── package.json
│
├── frontend/                   # Next.js frontend
│   ├── app/                   # Next.js App Router
│   ├── lib/                   # Types & API client
│   ├── store/                 # Zustand state management
│   └── package.json
│
└── documentation/             # Complete specifications
    ├── specs/                 # Architecture, agents, API
    ├── plan/                  # Implementation phases
    └── other docs/            # User workflows
```

## 🏗️ Architecture

### Multi-Agent Pipeline
```
User Input → Agent 1 (Intent Parser) → Chart Type Resolver → 
Agent 2 (Data Transformer) → Jupyter Execution → Validation → 
Theme Resolver → Agent 3 (Chart Builder) → Frontend Render
```

### Tech Stack
- **Frontend**: Next.js 16, React 19, Vercel AI SDK, Observable Plot, Zustand, TailwindCSS
- **Backend**: Node.js, Express, Vercel AI SDK, OpenAI GPT-4o
- **Data**: Zod schemas, contract-first validation

## 📊 Available Features (Phase 1)

### Chart Types (10)
- lineY (Time Series)
- barY (Vertical Bar)
- barX (Horizontal Bar)
- dot (Scatter Plot)
- areaY (Area Chart)
- cell (Heatmap)
- boxY (Box Plot)
- ruleY (Reference Line)
- text (Annotations)
- frame (Borders)

### Themes (5)
- light
- dark
- natural
- academic
- greyscale

## 🧪 Testing

### Backend Tests
```bash
cd backend
npm test
```

### Test Endpoints
```bash
# Health check
curl http://localhost:8000/health

# List charts
curl http://localhost:8000/charts

# List themes
curl http://localhost:8000/themes

# Parse intent (Agent 1)
curl -X POST http://localhost:8000/test/parse-intent \
  -H "Content-Type: application/json" \
  -d '{"user_message": "Show sales over time", "badges": []}'
```

## 📖 Documentation

See `/documentation` folder for complete specifications:
- `specs/ARCHITECTURE.md` - System architecture
- `specs/AGENT_SPECIFICATIONS.md` - All 4 agents
- `specs/API_SPECIFICATION.md` - API endpoints
- `specs/DATA_CONTRACTS.md` - Zod schemas
- `plan/IMPLEMENTATION_PHASES.md` - 6-phase plan

## 🎯 Implementation Phases

- ✅ **Phase 1** (Weeks 1-2): Foundation
- ⏳ **Phase 2** (Weeks 3-4): Data Pipeline
- ⏳ **Phase 3** (Weeks 5-6): Chart Generation
- ⏳ **Phase 4** (Weeks 7-8): Editing
- ⏳ **Phase 5** (Weeks 9-10): Thread Management
- ⏳ **Phase 6** (Weeks 11-12): Polish & Export

## 🔑 Environment Variables

### Backend (.env)
```bash
OPENAI_API_KEY=your_key_here
PORT=8000
NODE_ENV=development
CORS_ORIGIN=http://localhost:3000
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 📝 License

MIT

## 👥 Contributing

This is a spec-driven MVP. All changes should align with specifications in `/documentation`.
