# CortexAI — Multi-Agent AI Platform

A full-stack multi-agent AI web application featuring automatic intent routing via **LangGraph**, specialized AI agents (Chat, Web Search, Coding Artifacts, PDF/PPT Generation, PDF RAG, Image Generation & Analysis), **Firebase Google Auth / Guest Login**, **Redis-backed sessions & rate limiting**, and **Razorpay credit billing**.

For a deep dive into the microservices, LangGraph routing, memory caching, and deployment topology, see [ARCHITECTURE.md](./ARCHITECTURE.md).

---

## Features

- **LangGraph Multi-Agent Router**: Automatically classifies queries (or routes by uploaded file MIME type / manual agent selection) to the right agent.
- **8 Specialized Agents**:
  - **Chat**: General conversational assistant with Redis sliding-window context.
  - **Search**: Real-time web lookup using Tavily before response synthesis.
  - **Coding**: Generates code/web apps rendered in an interactive Monaco Editor & live artifact viewer.
  - **PDF & PPT Generators**: Creates downloadable PDFs (`pdfkit`) and PowerPoint decks (`pptxgenjs`).
  - **PDF RAG**: Parses uploaded PDFs, chunks text, embeds, and answers questions using **Qdrant**.
  - **Vision & Image Analyzer**: Generates images and analyzes uploaded images.
- **Multi-Provider LLM Fallback**: Automatically falls back across **Groq** (`llama-3.3-70b-versatile`), **Google Gemini** (`gemini-1.5-flash`), and **OpenRouter** (`deepseek/deepseek-chat`).
- **Auth & Sessions**: Instant Guest Login and Google Sign-In via Firebase Auth, backed by Redis `httpOnly` session cookies.
- **Usage Controls & Billing**: Per-minute Redis rate limits, credit deduction per agent, and Razorpay checkout for `Free` (`100` credits), `Starter` (`₹199` / `500` credits), and `Pro` (`₹499` / `1000` credits) plans.

---

## Tech Stack

- **Frontend**: React 19, Vite 8, Redux Toolkit, Tailwind CSS 4, Axios, Monaco Editor, React Markdown, Lucide React, Motion, Firebase Client SDK
- **Backend**: Node.js (ESM), Express 5, `express-http-proxy`, Multer
- **AI / RAG**: `@langchain/langgraph`, `@langchain/groq`, `@langchain/google-genai`, `@langchain/openrouter`, `@langchain/tavily`, `@langchain/qdrant`, `pdf-parse`, `pdfkit`, `pptxgenjs`
- **Databases & Cloud**: MongoDB (Mongoose), Redis (`ioredis`), Qdrant, AWS S3, Firebase Admin SDK, Razorpay

---

## Project Structure

```text
1.cortexAI/
├── ARCHITECTURE.md              # System design, diagrams, and data flows
├── DEPLOYMENT.md                # Production deployment guide (Vercel + Render/Railway)
├── PROJECT_REPORT.md            # Detailed academic/technical project report
├── render.yaml                  # Render Blueprint for backend microservices
├── vercel.json                  # Root Vercel SPA config
├── start-all.ps1                # Windows PowerShell launcher for all services
├── start-all.bat                # Windows Command Prompt launcher
├── frontend/                    # React + Vite frontend (:5173)
│   ├── src/
│   │   ├── components/          # ChatArea, ChatInput, SideBar, Artifact, BillingDrawer, Modals
│   │   ├── features/            # API calls (auth, chat, agent, billing)
│   │   ├── pages/               # Home, Developers
│   │   └── redux/               # userSlice, conversationSlice, messageSlice
│   └── utils/                   # axios & firebase config
└── backend/
    ├── docker-compose.yml       # Local Redis (:6379) & MongoDB (:27017)
    ├── docker-compose.prod.yml  # Production multi-container stack
    ├── shared/redis/            # Shared ioredis client
    ├── gateway/                 # API Gateway (:8000)
    └── services/
        ├── auth/                # Auth & credit management (:8001)
        ├── chat/                # Conversations & messages (:8002)
        ├── agent/               # LangGraph router & 8 AI agents (:8003)
        └── billing/             # Razorpay orders & verification (:8004)
```

---

## Local Development Setup

### Prerequisites
- **Node.js** (v18+ recommended)
- **Docker Desktop** (for local Redis and MongoDB)

### 1. Environment Variables

Create `.env` files in each service folder (these are git-ignored):

- `frontend/.env`:
  ```env
  VITE_SERVER_URL=http://localhost:8000
  VITE_FIREBASE_API_KEY=your_firebase_api_key
  VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
  ```
- `backend/gateway/.env`:
  ```env
  PORT=8000
  AUTH_SERVICE=http://localhost:8001
  CHAT_SERVICE=http://localhost:8002
  AGENT_SERVICE=http://localhost:8003
  BILLING_SERVICE=http://localhost:8004
  FRONTEND_URL=http://localhost:5173
  REDIS_URL=redis://localhost:6379
  ```
- `backend/services/auth/.env`:
  ```env
  PORT=8001
  MONGODB_URI=mongodb://localhost:27017/auth
  REDIS_URL=redis://localhost:6379
  ```
  *(If using Firebase Admin verification, place `serviceAccountKey.json` in `backend/services/auth/`.)*
- `backend/services/chat/.env`:
  ```env
  PORT=8002
  MONGODB_URI=mongodb://localhost:27017/chat
  ```
- `backend/services/agent/.env`:
  ```env
  PORT=8003
  MONGODB_URI=mongodb://localhost:27017/agent
  CHAT_SERVICE=http://localhost:8002
  AUTH_SERVICE=http://localhost:8001
  REDIS_URL=redis://localhost:6379
  GROQ_API_KEY=your_groq_key
  GOOGLE_API_KEY=your_google_gemini_key
  OPENROUTER_API_KEY=your_openrouter_key
  TAVILY_API_KEY=your_tavily_key
  QDRANT_URL=your_qdrant_url
  QDRANT_API_KEY=your_qdrant_key
  AWS_REGION=your_aws_region
  AWS_ACCESS_KEY_ID=your_aws_access_key
  AWS_SECRET_KEY=your_aws_secret_key
  AWS_BUCKET_NAME=your_s3_bucket
  ```
- `backend/services/billing/.env`:
  ```env
  PORT=8004
  MONGODB_URI=mongodb://localhost:27017/billing
  AUTH_SERVICE=http://localhost:8001
  RAZORPAY_KEY_ID=your_razorpay_key_id
  RAZORPAY_KEY_SECRET=your_razorpay_key_secret
  ```

### 2. Run Everything (Quick Start on Windows)

Make sure Docker Desktop is running, then run:
```powershell
.\start-all.ps1
```
Or open 7 separate VS Code terminals from the project root:

```powershell
# Terminal 1 - Redis & MongoDB
cd backend; docker compose up -d

# Terminal 2 - API Gateway (:8000)
cd backend\gateway; npm install; npm run dev

# Terminal 3 - Auth Service (:8001)
cd backend\services\auth; npm install; npm run dev

# Terminal 4 - Chat Service (:8002)
cd backend\services\chat; npm install; npm run dev

# Terminal 5 - Agent Service (:8003)
cd backend\services\agent; npm install; npm run dev

# Terminal 6 - Billing Service (:8004)
cd backend\services\billing; npm install; npm run dev

# Terminal 7 - Frontend (:5173)
cd frontend; npm install; npm run dev
```

Open **http://localhost:5173** in your browser.

---

## API Gateway Routes (`:8000`)

| Prefix | Target Service | Auth Required |
| :--- | :--- | :--- |
| `/api/auth/*` | Auth Service (`:8001`) | No |
| `/api/me` | Gateway Controller | Yes (`session` cookie) |
| `/api/chat/*` | Chat Service (`:8002`) | Yes (`session` cookie) |
| `/api/agent/*` | Agent Service (`:8003`) | Yes (`session` cookie) |
| `/api/billing/*` | Billing Service (`:8004`) | Yes (`session` cookie) |

---

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for step-by-step instructions to deploy:
- **Frontend** on **Vercel** (`vercel.json` / `frontend/vercel.json`)
- **Backend Microservices** on **Render** (`render.yaml`) or **Railway** (`backend/docker-compose.prod.yml`)
- **Cloud Databases** on **MongoDB Atlas** and **Upstash Redis**
