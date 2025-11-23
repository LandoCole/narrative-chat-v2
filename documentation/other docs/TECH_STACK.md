# Technology Stack

## Overview

Complete technology stack for Narrative Data Scientist MVP with version requirements and rationale.

---

## Frontend Stack

### Core Framework
- **Next.js 16** (React 19)
  - Server-side rendering
  - API routes (not used in MVP)
  - File-based routing
  - Built-in optimization

### LLM Integration
- **Vercel AI SDK** (`ai`, `@ai-sdk/openai`)
  - Version: Latest (3.x)
  - Unified LLM interface
  - Tool calling support
  - Streaming capabilities
  - TypeScript support

### Visualization
- **Observable Plot** (`@observablehq/plot`)
  - Version: 0.6.x
  - Declarative charting
  - D3-based
  - Highly customizable
  - Production-ready

### State Management
- **Zustand** (`zustand`)
  - Version: 4.x
  - Lightweight (1KB)
  - Simple API
  - TypeScript support
  - No boilerplate

### Styling
- **TailwindCSS** (`tailwindcss`)
  - Version: 3.x
  - Utility-first CSS
  - Custom design system
  - JIT compilation
  - Dark mode support

### UI Components
- **Radix UI** (`@radix-ui/react-*`)
  - Headless components
  - Accessible by default
  - Unstyled (style with Tailwind)
  - Components: Dialog, Dropdown, Slider, Switch

### Icons
- **Lucide React** (`lucide-react`)
  - Version: Latest
  - Consistent icon set
  - Tree-shakeable
  - TypeScript support

### Validation
- **Zod** (`zod`)
  - Version: 3.x
  - TypeScript-first schema validation
  - Runtime type checking
  - Used for all data contracts

### Language
- **TypeScript** 5.x
  - Type safety
  - Better IDE support
  - Catch errors at compile time

---

## Backend Stack

### Core Framework
- **FastAPI** (`fastapi`)
  - Version: 0.104+
  - Modern Python web framework
  - Async support
  - Auto-generated OpenAPI docs
  - Fast performance

### Server
- **Uvicorn** (`uvicorn`)
  - Version: 0.24+
  - ASGI server
  - Production-ready
  - Hot reload in development

### LLM Integration
- **OpenAI Python SDK** (`openai`)
  - Version: 1.x
  - Official OpenAI client
  - GPT-4o support
  - Async support

### Jupyter Integration
- **Jupyter Client** (`jupyter-client`)
  - Version: 8.x
  - Kernel management
  - Code execution
  - Output capture

### Data Processing
- **pandas** (`pandas`)
  - Version: 2.x
  - Data manipulation
  - CSV/Excel reading
  - Data transformation

- **numpy** (`numpy`)
  - Version: 1.x
  - Numerical operations
  - Array operations

### Validation
- **Pydantic** (`pydantic`)
  - Version: 2.x
  - Data validation
  - Settings management
  - FastAPI integration

### Environment
- **python-dotenv** (`python-dotenv`)
  - Version: 1.x
  - Environment variable loading
  - .env file support

### Language
- **Python** 3.10+
  - Modern syntax
  - Type hints
  - Async/await support

---

## Development Tools

### Package Managers
- **Frontend**: pnpm (fast, efficient)
- **Backend**: pip + venv (standard Python)

### Code Quality
- **Frontend**:
  - ESLint (linting)
  - Prettier (formatting)
  - TypeScript compiler (type checking)

- **Backend**:
  - Black (formatting)
  - isort (import sorting)
  - mypy (type checking)
  - pylint (linting)

### Testing
- **Frontend**:
  - Jest (unit tests)
  - React Testing Library (component tests)
  - Playwright (E2E tests)

- **Backend**:
  - pytest (all tests)
  - pytest-asyncio (async tests)
  - pytest-cov (coverage)

### Version Control
- **Git** + **GitHub**
  - Feature branches
  - Pull request workflow
  - GitHub Actions for CI/CD

---

## Infrastructure

### Hosting
- **Railway**
  - Frontend deployment
  - Backend deployment
  - Environment variables
  - Auto-scaling
  - Zero-downtime deploys

### File Storage
- **MVP**: Local filesystem (ephemeral)
- **Future**: AWS S3

### Database
- **MVP**: None (in-memory)
- **Future**: PostgreSQL

### Monitoring
- **Railway Logs**
  - Application logs
  - Error tracking
  - Performance metrics

---

## External Services

### LLM Provider
- **OpenAI**
  - Model: GPT-4o
  - API: REST
  - Rate limits: Tier-based
  - Cost: ~$0.01 per request

### CDN
- **Vercel Edge Network** (via Next.js)
  - Static asset delivery
  - Global distribution
  - Automatic optimization

---

## Version Requirements

### Frontend Dependencies
```json
{
  "dependencies": {
    "next": "^16.0.0",
    "react": "^19.0.0",
    "react-dom": "^19.0.0",
    "ai": "^3.0.0",
    "@ai-sdk/openai": "^0.0.24",
    "@observablehq/plot": "^0.6.0",
    "zustand": "^4.4.0",
    "zod": "^3.22.0",
    "@radix-ui/react-dialog": "^1.0.5",
    "@radix-ui/react-dropdown-menu": "^2.0.6",
    "@radix-ui/react-slider": "^1.1.2",
    "@radix-ui/react-switch": "^1.0.3",
    "lucide-react": "^0.294.0",
    "tailwindcss": "^3.3.0"
  },
  "devDependencies": {
    "@types/node": "^20.0.0",
    "@types/react": "^18.2.0",
    "typescript": "^5.3.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  }
}
```

### Backend Dependencies
```txt
fastapi==0.104.1
uvicorn[standard]==0.24.0
openai==1.3.0
jupyter-client==8.6.0
pandas==2.1.3
numpy==1.26.2
pydantic==2.5.0
python-dotenv==1.0.0
pytest==7.4.3
pytest-asyncio==0.21.1
black==23.11.0
```

---

## Installation

### Frontend Setup
```bash
cd frontend
pnpm install
pnpm dev
```

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

---

## Environment Variables

### Frontend (.env.local)
```
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### Backend (.env)
```
OPENAI_API_KEY=sk-...
ENVIRONMENT=development
ALLOWED_ORIGINS=http://localhost:3000
```

---

## Why These Choices?

### Next.js + React
- Industry standard
- Great developer experience
- Built-in optimization
- Large ecosystem

### Vercel AI SDK
- Unified LLM interface
- Tool calling built-in
- TypeScript support
- Future-proof (multi-provider)

### Observable Plot
- Declarative syntax (easy for LLM)
- JavaScript-based (frontend rendering)
- Highly customizable
- Production-ready

### Zustand
- Simplest state management
- No boilerplate
- Perfect for MVP
- Easy to migrate later

### FastAPI
- Modern Python framework
- Fast performance
- Auto-generated docs
- Async support

### Jupyter Client
- Standard for Python execution
- Kernel isolation
- Output capture
- Variable persistence

### Railway
- Simple deployment
- Good free tier
- Auto-scaling
- Zero config

---

## Future Considerations

### Potential Additions
- **Database**: PostgreSQL for persistence
- **Cache**: Redis for session caching
- **Queue**: Celery for background jobs
- **Storage**: S3 for file uploads
- **Auth**: NextAuth.js for authentication
- **Analytics**: PostHog or Mixpanel
- **Error Tracking**: Sentry
- **Monitoring**: Datadog or New Relic

### Potential Replacements
- **State**: Could migrate to Redux if complexity grows
- **Hosting**: Could migrate to AWS/GCP for more control
- **LLM**: Could add Anthropic, Gemini via AI SDK

---

## Changelog

### Version 1.0.0 (2025-11-23)
- Initial tech stack definition
- All dependencies specified
- Installation instructions provided
