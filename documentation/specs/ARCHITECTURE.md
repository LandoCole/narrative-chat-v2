# Architecture Specification

## System Overview

Narrative is a chat-based data analysis platform using a multi-agent LLM architecture with contract-based data transformations to ensure reliable chart generation.

---

## High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         FRONTEND (Next.js)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │ SpoolWindow  │  │  ChartCard   │  │  EditDrawer  │          │
│  │  (Threads)   │  │ (Observable) │  │  (Controls)  │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
│         │                  │                  │                  │
│         └──────────────────┴──────────────────┘                  │
│                            │                                     │
│                    Zustand Store                                 │
│                            │                                     │
└────────────────────────────┼─────────────────────────────────────┘
                             │ HTTP/REST
                             │
┌────────────────────────────┼─────────────────────────────────────┐
│                    BACKEND (FastAPI)                             │
│                            │                                     │
│  ┌─────────────────────────┴──────────────────────────┐         │
│  │              API Endpoints                          │         │
│  │  /thread/execute  /thread/remix  /upload           │         │
│  └─────────────────────────┬──────────────────────────┘         │
│                            │                                     │
│  ┌─────────────────────────┴──────────────────────────┐         │
│  │           Multi-Agent Pipeline                      │         │
│  │                                                     │         │
│  │  Agent 1: Intent Parser                            │         │
│  │      ↓                                              │         │
│  │  Chart Type Resolver Tool                          │         │
│  │      ↓                                              │         │
│  │  Agent 2: Data Transformer                         │         │
│  │      ↓                                              │         │
│  │  Jupyter Kernel Execution                          │         │
│  │      ↓                                              │         │
│  │  Data Contract Validation                          │         │
│  │      ↓                                              │         │
│  │  Theme Resolver Tool                               │         │
│  │      ↓                                              │         │
│  │  Agent 3: Chart Spec Builder                       │         │
│  │      ↓                                              │         │
│  │  [User clicks Edit]                                │         │
│  │      ↓                                              │         │
│  │  Agent 4: Controls Generator (Lazy)                │         │
│  └─────────────────────────────────────────────────────┘         │
│                            │                                     │
│  ┌─────────────────────────┴──────────────────────────┐         │
│  │         Jupyter Kernel Manager                      │         │
│  │  (1 kernel per spool, persistent sessions)         │         │
│  └─────────────────────────────────────────────────────┘         │
└──────────────────────────────────────────────────────────────────┘
                             │
                             │
┌────────────────────────────┼─────────────────────────────────────┐
│                    EXTERNAL SERVICES                             │
│                                                                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   OpenAI     │  │ File Storage │  │   Jupyter    │          │
│  │   GPT-4o     │  │ (Local/S3)   │  │   Kernel     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└──────────────────────────────────────────────────────────────────┘
```

---

## Core Principles

### 1. Contract-First Design
- Chart type determines required data structure
- Python code must output data matching contract
- Validation layer enforces contracts
- No chart rendering without valid data

### 2. Agent Separation
- Each agent has single responsibility
- Agents communicate via structured JSON
- No shared state between agents
- Easy to test and debug independently

### 3. Error Resilience
- Up to 5 automatic repair attempts
- Rich error context for debugging
- User-friendly error messages
- Graceful degradation

### 4. Lazy Loading
- Edit controls generated on-demand
- Reduces initial load time
- Improves perceived performance
- Only load what's needed

### 5. Stateless Backend
- No session state in backend (except kernel)
- All state managed in frontend
- Easy to scale horizontally
- Simple deployment

---

## Technology Stack

### Frontend
- **Framework**: Next.js 16 (React 19)
- **LLM Integration**: Vercel AI SDK (@ai-sdk/openai, ai)
- **Visualization**: @observablehq/plot
- **State Management**: Zustand
- **Styling**: TailwindCSS (black/white/gray palette)
- **UI Components**: Radix UI (headless)
- **Icons**: Lucide React
- **Language**: TypeScript 5+

### Backend
- **Framework**: FastAPI (Python 3.10+)
- **LLM Integration**: Vercel AI SDK (for orchestration)
- **LLM Provider**: OpenAI GPT-4o
- **Execution**: Jupyter Kernel (jupyter-client)
- **Data Processing**: pandas, numpy
- **Validation**: Pydantic
- **File Storage**: Local filesystem (dev), S3 (prod)
- **Environment**: python-dotenv

### Why Vercel AI SDK?
- **Unified API**: Consistent interface across frontend/backend
- **Tool Calling**: Built-in function calling for Chart/Theme Resolvers
- **Streaming**: Native streaming support (future enhancement)
- **Type Safety**: Full TypeScript support with Zod schemas
- **Error Handling**: Robust retry and error handling
- **Multi-Agent**: Easy orchestration of multiple LLM calls

---

## Data Flow

### Chart Creation Flow

```
1. User Input
   ├─ Text: "Show sales trends by region"
   └─ Badges: [Chart Type: Line, Theme: Dark]
   
2. Agent 1: Intent Parser
   ├─ Input: User text + badges
   └─ Output: Structured intent JSON
   
3. Chart Type Resolver Tool
   ├─ Input: Intent JSON
   └─ Output: Chart contract + demo code
   
4. Agent 2: Data Transformer
   ├─ Input: Intent + contract + files
   └─ Output: Python code
   
5. Jupyter Execution
   ├─ Execute Python code
   ├─ If error → repair loop (5x)
   └─ Output: chart_data + data_schema
   
6. Data Contract Validation
   ├─ Validate against contract
   └─ If invalid → return error
   
7. Theme Resolver Tool
   ├─ Input: Chart type + theme name
   └─ Output: Theme colors + styling
   
8. Agent 3: Chart Spec Builder
   ├─ Input: Data + contract + theme
   └─ Output: Observable Plot spec
   
9. Frontend Rendering
   ├─ Receive chart spec + data
   └─ Render with Observable Plot
   
10. [User clicks Edit]
    
11. Agent 4: Controls Generator
    ├─ Input: Chart spec
    └─ Output: Edit control definitions
```

### Edit Flow

```
1. User Changes Control
   ├─ Example: Change line color to blue
   
2. Frontend Updates Chart Spec
   ├─ Modify spec.stroke = "blue"
   
3. Observable Plot Re-renders
   ├─ Instant visual update
   └─ No backend call needed
   
4. User Clicks Save
   ├─ POST /thread/update-chart
   └─ Backend stores updated spec
```

### Remix Flow

```
1. User Clicks Remix on Thread 1
   
2. Backend Duplicates Thread
   ├─ Copy Python code from Thread 1
   ├─ Copy data files
   └─ Create Thread 2 (new cell)
   
3. User Modifies Prompt
   ├─ Example: "Show only West region"
   
4. Agent Pipeline Re-runs
   ├─ Agent 1 parses new intent
   ├─ Agent 2 modifies Python code
   ├─ Jupyter executes in new cell
   └─ Agent 3 generates new chart
   
5. Thread 2 Displays New Chart
   └─ Original Thread 1 unchanged
```

---

## Scalability Considerations

### MVP (Single Spool)
- 1 Jupyter kernel per session
- In-memory thread storage
- Local file storage
- Single user (no auth)

### Future (Multi-Spool)
- Database for persistence (PostgreSQL)
- Kernel pooling and management
- S3 for file storage
- Multi-user with authentication
- Horizontal scaling of backend

---

## Security Considerations

### MVP
- No user authentication
- Local file storage (sandboxed)
- Jupyter kernel isolation per session
- No external API calls from Python (yet)

### Future
- User authentication (JWT)
- File access control
- Kernel resource limits
- API rate limiting
- Input sanitization for Python code

---

## Performance Considerations

### Optimization Strategies
1. **Lazy Loading**: Edit controls only when needed
2. **Client-Side Rendering**: Charts render in browser
3. **Caching**: Chart specs cached in frontend
4. **Async Operations**: All LLM calls are async
5. **Streaming**: Future enhancement for real-time responses

### Expected Performance
- Intent parsing: <1s
- Python code generation: 1-2s
- Python execution: 1-5s (depends on data size)
- Chart spec generation: 1-2s
- Total chart creation: 3-10s
- Edit control generation: 1-2s
- Live edit updates: <100ms (client-side)

---

## Error Handling Strategy

### Error Categories

1. **User Input Errors**
   - Invalid file format
   - Empty dataset
   - Ambiguous prompt
   - **Action**: Clear error message, suggest fix

2. **Data Processing Errors**
   - Column not found
   - Type mismatch
   - Null values
   - **Action**: Auto-repair up to 5x, then user-friendly error

3. **Validation Errors**
   - Data doesn't match contract
   - Missing required columns
   - **Action**: Return specific error, don't proceed

4. **System Errors**
   - Kernel crash
   - LLM timeout
   - Network error
   - **Action**: Retry, fallback, or graceful degradation

---

## Deployment Architecture

### Development
```
Local Machine
├─ Frontend: localhost:3000
├─ Backend: localhost:8000
└─ Jupyter: In-process kernel
```

### Production (Railway)
```
Railway
├─ Frontend Service (Next.js)
│  └─ Environment: Node.js
├─ Backend Service (FastAPI)
│  ├─ Environment: Python 3.10
│  └─ Jupyter kernels (ephemeral)
└─ S3 Bucket (File Storage)
```

---

## Key Design Decisions

### Why Observable Plot?
- **JavaScript-based**: Renders in browser, not server
- **Declarative**: Easy for LLM to generate specs
- **Customizable**: Full control over styling
- **Production-ready**: Battle-tested library

### Why Contract-First?
- **Reliability**: Guarantees data/chart compatibility
- **Validation**: Catch errors before rendering
- **Debugging**: Clear failure points
- **Testing**: Easy to verify contracts

### Why Multi-Agent?
- **Modularity**: Each agent is independent
- **Testability**: Test agents in isolation
- **Maintainability**: Easy to update one agent
- **Prompt Engineering**: Focused prompts per task

### Why Zustand?
- **Lightweight**: Only 1KB
- **Simple**: Minimal boilerplate
- **TypeScript**: Full type safety
- **React**: Perfect for React apps

### Why Embedded Tools (not MCP)?
- **Simplicity**: Faster MVP development
- **Deployment**: Fewer moving parts
- **Migration Path**: Can move to MCP later
- **Control**: Full control over tool behavior

---

## Future Architecture Enhancements

### Phase 2: Multi-Spool Support
- Database layer (PostgreSQL)
- Spool persistence
- Kernel management service
- User sessions

### Phase 3: Collaboration
- Real-time updates (WebSockets)
- Shared spools
- Comment threads
- Version history

### Phase 4: Advanced Features
- API data sources
- Custom chart types
- Report builder
- Export to PDF/PowerPoint

### Phase 5: MCP Migration
- Chart Type Resolver → MCP server
- Theme Resolver → MCP server
- Data Source connectors → MCP servers
- Reusable across projects

---

## Success Metrics

### MVP Success Criteria
- ✅ Chart creation in <10s
- ✅ Edit updates in <100ms
- ✅ Error recovery rate >80%
- ✅ All 10 chart types functional
- ✅ All 5 themes functional
- ✅ Notebook export works

### Performance Targets
- P50 response time: <5s
- P95 response time: <15s
- Error rate: <5%
- Uptime: >99% (production)

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial architecture specification
- Multi-agent pipeline design
- Technology stack selection
- Contract-first approach defined
