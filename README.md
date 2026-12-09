# AlgoRiftAI â€” Intelligent Multi-Agent AI Platform

> **Semester Project** Â· Full-Stack Microservices & Multi-Agent AI Workspace

**AlgoRiftAI** is a unified, cloud-deployed multi-agent AI platform built with **React 19**, **Node.js / Express 5 microservices**, and **LangGraph**. Instead of switching between separate tools for conversation, web research, code generation, document Q&A, PDF/PPT creation, and image generation, a central LangGraph router classifies intent (or inspects uploaded files) and dispatches requests to specialized AI agents with multi-provider LLM fallback, Redis session/rate-limit management, and Razorpay credit billing.

---

## Live Deployments & Documentation

| Resource | Link |
| :--- | :--- |
| **Live Web App (Vercel)** | **https://algorift--ai.vercel.app** |
| **Live Backend Gateway (Railway)** | **https://backend-production-756140fb.up.railway.app** |
| **GitHub Repository** | **https://github.com/ankitpatil7/AlgoRiftAi** |
| **System Architecture Doc** | [ARCHITECTURE.md](./ARCHITECTURE.md) |
| **Production Deployment Guide** | [DEPLOYMENT.md](./DEPLOYMENT.md) |
| **Academic Project Report** | [PROJECT_REPORT.md](./PROJECT_REPORT.md) |

---

## Semester Project Team

Designed and engineered collaboratively by:

| Member | Role | Key Contributions | Core Stack |
| :--- | :--- | :--- | :--- |
| **Ankit** | **Frontend & Product Experience Lead** | Designed and built the interactive dark-mode workspace, Redux state slices, Firebase/Guest login modals, **Monaco Editor** code artifact panel with live sandboxed iframe previews, and Razorpay billing drawer | React 19, Vite 8, Redux Toolkit, Tailwind CSS 4, Monaco Editor, Motion |
| **Tejaswini** | **Backend & Distributed Systems Lead** | Engineered the Express 5 API Gateway (`:8000`), Redis session store & sliding-window rate limiter, `x-user-id` proxy authentication, Docker Compose / unified production container runner, and Auth, Chat & Billing services | Node.js, Express 5, Redis (`ioredis`), MongoDB (Mongoose), Docker, Razorpay |
| **Vedika** | **AI Systems & Intelligence Lead** | Architected the **LangGraph** state graph and multi-strategy intent router, 8 specialized AI agents, multi-provider LLM fallback (**Groq / Gemini / OpenRouter**), Qdrant PDF RAG pipeline, and Tavily web search integration | LangGraph, LangChain, Groq LPU, Google Gemini, OpenRouter, Qdrant, Tavily |

---

## Problem Statement & Objectives

1. **Fragmented AI Workflows**: Unify chat, live search, coding with live preview, PDF Q&A (RAG), document generation (PDF/PPT), and image generation/analysis into one interface.
2. **Reliable Intent Routing**: Combine manual selection, file MIME-type detection, LLM classification, and keyword regex fallbacks inside a LangGraph `StateGraph`.
3. **Provider Resilience**: Automatically fall back across Groq, Google Gemini, and OpenRouter if a provider key is unavailable or rate-limited.
4. **Production Security & Governance**: Protect services behind an API Gateway with Redis-backed `httpOnly` sessions, per-agent rate limits, and credit-based usage tracking.

---

## System Architecture

### 1. Microservices & Cloud Topology

```mermaid
flowchart LR
    User["User Browser"] --> FE["Vercel Frontend (algorift--ai.vercel.app)"]
    FE -->|"HTTPS + Credentials Cookie"| GW["API Gateway (:8000 / Railway)"]

    subgraph Backend["Backend Microservices"]
        GW -->|"/api/auth/*"| AUTH["Auth Service (:8001)"]
        GW -->|"/api/chat/* (x-user-id)"| CHAT["Chat Service (:8002)"]
        GW -->|"/api/agent/* (x-user-id)"| AGENT["Agent Service (:8003)"]
        GW -->|"/api/billing/* (x-user-id)"| BILL["Billing Service (:8004)"]
    end

    subgraph Storage["Databases & Storage"]
        REDIS[("Redis")]
        MONGO[("MongoDB")]
        QDRANT[("Qdrant Vector DB")]
        S3[("AWS S3")]
    end

    subgraph Providers["External AI, Auth & Payments"]
        FB["Firebase Auth"]
        GROQ["Groq (Llama 3.3 70B)"]
        GEM["Google Gemini 1.5 Flash"]
        OR["OpenRouter (DeepSeek Chat)"]
        TAV["Tavily Search"]
        RZP["Razorpay"]
    end

    GW --> REDIS
    AUTH --> REDIS
    AUTH --> MONGO
    AUTH --> FB
    CHAT --> MONGO
    AGENT --> REDIS
    AGENT --> MONGO
    AGENT --> QDRANT
    AGENT --> S3
    AGENT --> GROQ
    AGENT --> GEM
    AGENT --> OR
    AGENT --> TAV
    BILL --> MONGO
    BILL --> RZP
```

### 2. LangGraph Multi-Agent Routing Flow

```mermaid
flowchart TD
    Start(["User Prompt / File"]) --> Router["LangGraph Router Node"]
    Router -->|"Auto / Chat"| Chat["Chat Agent"]
    Router -->|"Search"| Search["Search Agent (Tavily)"]
    Router -->|"Coding"| Coding["Coding Agent (Artifacts + Live Preview)"]
    Router -->|"PDF Gen"| PdfGen["PDF Agent (pdfkit + S3)"]
    Router -->|"PPT Gen"| PptGen["PPT Agent (pptxgenjs + S3)"]
    Router -->|"Vision"| Vision["Vision Agent (Image Generation)"]
    Router -->|"Uploaded PDF"| PdfRag["PDF RAG Agent (pdf-parse + Qdrant)"]
    Router -->|"Uploaded Image"| ImgAnalyze["Image Analyzer Agent"]

    Search --> Chat
    Chat --> End(["Response + Memory + Chat Persistence"])
    Coding --> End
    PdfGen --> End
    PptGen --> End
    Vision --> End
    PdfRag --> End
    ImgAnalyze --> End
```

### 3. Authentication & Gateway Request Flow

```mermaid
sequenceDiagram
    participant C as Frontend (Vercel)
    participant G as API Gateway
    participant R as Redis
    participant A as Auth Service
    participant S as Chat / Agent / Billing

    C->>G: POST /api/auth/guest-login (or /google-login)
    G->>A: Proxy request
    A->>R: Store session-<uuid> (TTL 7 days)
    A-->>C: Set-Cookie: session=<uuid> (HttpOnly, SameSite=None, Secure)
    C->>G: POST /api/agent/chat (Cookie: session=<uuid>)
    G->>R: Validate session-<uuid>
    R-->>G: User session payload
    G->>S: Forward request with x-user-id header
    S-->>C: JSON answer, images, and code artifacts
```

---

## Specialized Agents, Rate Limits & Credits

| Agent | Capability | Rate Limit (`agentLimit.js`) | Credits / Request |
| :--- | :--- | :--- | :--- |
| **Chat** (`chat`) | General Q&A and synthesis with 20-message Redis memory | `20 req / min` | `1` credit |
| **Search** (`search`) | Live web search via Tavily + Wikipedia fallback before Chat synthesis | `5 req / min` | `5` credits |
| **Coding** (`coding`) | Multi-file code generation (`index.html`, `style.css`, `script.js`, etc.) with Monaco Editor & live preview | `5 req / min` | `10` credits |
| **PDF** (`pdf`) | Structured PDF document generation (`pdfkit`) uploaded to AWS S3 | `5 req / min` | `10` credits |
| **PPT** (`ppt`) | PowerPoint slide deck generation (`pptxgenjs`) uploaded to AWS S3 | `5 req / min` | `10` credits |
| **Vision** (`vision`) | AI image generation | `5 req / min` | `10` credits |
| **PDF RAG** (`pdfRag`) | PDF text extraction (`pdf-parse`), chunking, Gemini embeddings & Qdrant similarity retrieval | `5 req / min` | `10` credits |
| **Image Analyzer** (`imageAnalyzer`) | Multimodal understanding of uploaded images | `5 req / min` | `10` credits |

---

## Tech Stack

- **Frontend**: React 19, Vite 8, Redux Toolkit, Tailwind CSS 4, Axios, `@monaco-editor/react`, `react-markdown`, `remark-gfm`, `react-syntax-highlighter`, Lucide React, Motion, Firebase Client SDK
- **Backend**: Node.js (ESM), Express 5, `express-http-proxy`, Multer, Cookie Parser, Morgan, CORS
- **AI & Document Processing**: `@langchain/langgraph`, `@langchain/core`, `@langchain/groq`, `@langchain/google-genai`, `@langchain/openrouter`, `@langchain/tavily`, `@langchain/qdrant`, `@langchain/textsplitters`, `pdf-parse`, `pdfkit`, `pptxgenjs`
- **Databases, Storage & Auth**: MongoDB (`mongoose`), Redis (`ioredis`), Qdrant Vector DB, AWS S3 (`@aws-sdk/client-s3`), Firebase Admin SDK, Razorpay

---

## Project Structure

```text
AlgoRiftAi/
â”œâ”€â”€ README.md                    # Project overview, team, diagrams & setup
â”œâ”€â”€ ARCHITECTURE.md              # Detailed system architecture & flows
â”œâ”€â”€ DEPLOYMENT.md                # Production deployment guide
â”œâ”€â”€ PROJECT_REPORT.md            # Academic project report
â”œâ”€â”€ vercel.json                  # Root Vercel SPA configuration
â”œâ”€â”€ render.yaml                  # Render Blueprint for multi-service deployment
â”œâ”€â”€ start-all.ps1                # Windows PowerShell launcher (all local services)
â”œâ”€â”€ start-all.bat                # Windows Command Prompt launcher
â”œâ”€â”€ frontend/                    # React + Vite web application (:5173)
â”‚   â”œâ”€â”€ vercel.json              # Frontend Vercel SPA configuration
â”‚   â”œâ”€â”€ utils/                   # Axios client (with prod fallback) & Firebase setup
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ components/          # SideBar, ChatArea, ChatInput, MessageBubble, Artifact, BillingDrawer, Modals
â”‚       â”œâ”€â”€ features/            # API integration modules (auth, chat, agent, billing)
â”‚       â”œâ”€â”€ pages/               # Home, Developers
â”‚       â””â”€â”€ redux/               # userSlice, conversationSlice, messageSlice
â””â”€â”€ backend/
    â”œâ”€â”€ Dockerfile               # Unified production container for Railway deployment
    â”œâ”€â”€ start-prod.js            # Production process manager (Gateway + 4 microservices)
    â”œâ”€â”€ docker-compose.yml       # Local Redis (:6379) & MongoDB (:27017)
    â”œâ”€â”€ docker-compose.prod.yml  # Full containerized multi-service Compose stack
    â”œâ”€â”€ shared/redis/            # Shared Redis client
    â”œâ”€â”€ gateway/                 # API Gateway (:8000)
    â””â”€â”€ services/
        â”œâ”€â”€ auth/                # Auth, sessions & credit management (:8001)
        â”œâ”€â”€ chat/                # Conversations & message persistence (:8002)
        â”œâ”€â”€ agent/               # LangGraph router & 8 AI agents (:8003)
        â””â”€â”€ billing/             # Razorpay order creation & verification (:8004)
```

---

## API Gateway Routes & Billing Plans

### Gateway Endpoints (`:8000`)

| Prefix | Target Service | Auth Required |
| :--- | :--- | :--- |
| `/api/auth/*` | Auth Service (`:8001`) | No |
| `/api/me` | Gateway Controller | Yes (`session` cookie) |
| `/api/chat/*` | Chat Service (`:8002`) | Yes (`session` cookie) |
| `/api/agent/*` | Agent Service (`:8003`) | Yes (`session` cookie) |
| `/api/billing/*` | Billing Service (`:8004`) | Yes (`session` cookie) |

### Billing Plans (`backend/services/billing/config/Plans.js`)

| Plan ID | Name | Price (INR) | Credits | Validity |
| :--- | :--- | :--- | :--- | :--- |
| `free` | Free | `â‚¹0` | `100` | `30` days |
| `starter` | Starter | `â‚¹199` | `500` | `30` days |
| `pro` | Pro | `â‚¹499` | `1000` | `30` days |

---

## Local Development Setup

### Prerequisites
- **Node.js** (v18+ / v20+)
- **Docker Desktop** (for local Redis and MongoDB)

### 1. Environment Variables
Create `.env` files in each folder (all `.env` files are git-ignored):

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

### 2. Run Locally (VS Code Terminals)

Ensure Docker Desktop is running, then either run `.\start-all.ps1` on Windows or open 7 VS Code terminals from the repository root:

```powershell
# Terminal 1 â€” Redis & MongoDB
cd backend; docker compose up -d

# Terminal 2 â€” API Gateway (:8000)
cd backend\gateway; npm install; npm run dev

# Terminal 3 â€” Auth Service (:8001)
cd backend\services\auth; npm install; npm run dev

# Terminal 4 â€” Chat Service (:8002)
cd backend\services\chat; npm install; npm run dev

# Terminal 5 â€” Agent Service (:8003)
cd backend\services\agent; npm install; npm run dev

# Terminal 6 â€” Billing Service (:8004)
cd backend\services\billing; npm install; npm run dev

# Terminal 7 â€” Frontend (:5173)
cd frontend; npm install; npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Production Deployment

- **Frontend (Vercel)**: Deployed at **https://algorift--ai.vercel.app** using [vercel.json](./vercel.json) with `VITE_SERVER_URL=https://backend-production-756140fb.up.railway.app`.
- **Backend + Databases (Railway)**: Deployed at **https://backend-production-756140fb.up.railway.app** using [backend/Dockerfile](./backend/Dockerfile) and [backend/start-prod.js](./backend/start-prod.js) alongside managed **MongoDB** and **Redis** services.
- For alternative Render / Docker Compose instructions, see [DEPLOYMENT.md](./DEPLOYMENT.md).
