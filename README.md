# Narrative AI

AI-powered data analysis and visualization platform with conversational interface.

## 🎯 Overview

Narrative AI uses a single Master Agent powered by Claude Sonnet 4 to analyze data, answer questions, and create visualizations through natural conversation.

## ✨ Features

- **💬 Conversational Interface** - Chat naturally with AI about your data
- **📊 Data Analysis** - Upload CSV files and get instant insights
- **🗂️ Project Management** - Organize work into projects and threads
- **📁 Persistent Files** - Upload once, reference throughout conversation
- **🎨 Modern UI** - Clean three-pane workspace layout
- **🔄 Real-time Updates** - Instant responses with markdown formatting

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- pnpm (frontend)
- npm (backend)
- Anthropic API key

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
# Add your Anthropic API key to .env:
# ANTHROPIC_API_KEY=your_key_here

# Start backend
npm run dev
```

Backend runs on `http://localhost:8000`

3. **Frontend setup** (in new terminal):
```bash
cd frontend
pnpm install

# Start frontend
pnpm dev
```

Frontend runs on `http://localhost:3000`

4. **Open browser:**
Navigate to `http://localhost:3000` and click "Launch Workspace"

## 📁 Project Structure

```
narrative_chat_v2/
├── backend/                    # Node.js + Express backend
│   ├── src/
│   │   ├── agents/            # Master Agent
│   │   │   └── masterAgent.ts
│   │   ├── tools/             # Agent tools
│   │   │   ├── Tool.ts
│   │   │   └── analyzeDataTool.ts
│   │   ├── database/          # SQLite database
│   │   │   ├── db.ts
│   │   │   └── schema.sql
│   │   └── index.ts           # Express server
│   └── package.json
│
├── frontend/                   # Next.js frontend
│   ├── app/                   # Next.js App Router
│   │   ├── page.tsx           # Home page
│   │   └── workspace/[id]/    # Workspace page
│   ├── components/            # React components
│   │   ├── WorkspaceLayout.tsx
│   │   ├── ProjectsSidebar.tsx
│   │   ├── ActiveThreadPane.tsx
│   │   └── ChatPane.tsx
│   └── package.json
│
└── data/                      # Data storage
    ├── threads.db             # SQLite database
    └── uploads/               # Uploaded files
```

## 🏗️ Architecture

### Single Master Agent
```
User Message → Master Agent → Tools → Response
                    ↓
              analyze_data
              (more tools coming)
```

### Tech Stack
- **Frontend**: Next.js 15, React 19, TailwindCSS, shadcn/ui, react-markdown
- **Backend**: Node.js, Express, Anthropic SDK (Claude Sonnet 4)
- **Database**: SQLite with better-sqlite3
- **File Storage**: Local filesystem (data/uploads/)

## 📊 Current Features

### ✅ Implemented
- **Master Agent** - Single AI agent with tool-calling capabilities
- **Data Analysis Tool** - Analyze CSV files (structure, statistics, patterns)
- **Project Management** - Create, view, delete projects
- **Thread Management** - Create, view, delete threads within projects
- **File Upload** - Upload CSV files (persistent across conversation)
- **Chat Interface** - Markdown-formatted responses, user message bubbles
- **Three-Pane Layout** - Projects sidebar, artifacts pane, chat pane

### 🔜 Coming Soon
- Chart generation tool
- More data analysis capabilities
- Export functionality
- Collaborative features

## 🧪 Testing

### Backend Health Check
```bash
curl http://localhost:8000/health
```

### Test File Upload
1. Go to workspace
2. Click paperclip icon
3. Select a CSV file
4. Type: "What's in this data?"
5. Agent analyzes and responds

### Test Conversation
```
User: "analyze this data"
Agent: [Detailed analysis with statistics]

User: "what's the average?"
Agent: [Calculates and responds]
```

## 🔑 Environment Variables

### Backend (.env)
```bash
ANTHROPIC_API_KEY=your_key_here
PORT=8000
```

### Frontend (.env.local)
```bash
NEXT_PUBLIC_API_URL=http://localhost:8000
```

## 📡 API Endpoints

### Projects
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project with threads
- `DELETE /api/projects/:id` - Delete project

### Threads
- `POST /api/projects/:id/threads` - Create thread in project
- `DELETE /api/threads/:id` - Delete thread

### Files
- `POST /api/files/upload` - Upload file (requires thread_id)

### Chat
- `POST /api/chat` - Send message to master agent

## 💡 Usage Examples

### Upload and Analyze Data
```
1. Upload sales.csv
2. "Analyze this data"
3. Agent provides: rows, columns, types, statistics, patterns
```

### Follow-up Questions
```
User: "What's the total sales?"
Agent: [Calculates from data]

User: "Which region has highest sales?"
Agent: [Analyzes and responds]
```

### Persistent Context
```
Session 1: Upload file, get analysis
Session 2: Ask follow-up questions (file still available!)
```

## 🎨 UI Features

- **Markdown Rendering** - Rich text formatting in agent responses
- **White Message Bubbles** - Clean user messages with shadow
- **Project Sidebar** - Collapsible project/thread hierarchy
- **Delete Options** - Remove projects and threads
- **Smart Navigation** - Opens most recent thread automatically

## 📝 Recent Updates

- ✅ Migrated from multi-agent to single Master Agent
- ✅ Implemented persistent file storage
- ✅ Added project/thread management
- ✅ Upgraded chat UI with markdown
- ✅ Cleaned up codebase (removed 15 old files)
- ✅ Removed old documentation

## 🤝 Contributing

This project follows a clean, single-agent architecture. All new features should integrate through the Master Agent's tool system.

## 📄 License

MIT

---

**Built with Claude Sonnet 4 🚀**
