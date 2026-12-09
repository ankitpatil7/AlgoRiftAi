# AlgoRiftAI â€” System Architecture

AlgoRiftAI is a multi-agent AI web platform built with a **React + Vite** single-page frontend and a **Node.js / Express 5 microservices backend** orchestrated behind an API Gateway. Specialized AI workflows are powered by **LangGraph** and **LangChain** with multi-provider LLM fallback (**Groq**, **Google Gemini**, **OpenRouter**), **Redis** for sessions, sliding-window memory, and rate limiting, **MongoDB** for durable persistence, **Qdrant** for PDF vector RAG, and **AWS S3** for file/artifact storage.

---

## 1. High-Level System Topology

```mermaid
flowchart LR
    Browser["User Browser (React 19 + Vite 8)"]

    subgraph Edge["Frontend"]
        FE["AlgoRiftAI Web App (:5173 / Vercel)"]
    end

    subgraph Backend["Microservices Layer"]
        GW["API Gateway (:8000)"]
        AUTH["Auth Service (:8001)"]
        CHAT["Chat Service (:8002)"]
        AGENT["Agent Service (:8003)"]
        BILL["Billing Service (:8004)"]
    end

    subgraph Data["State, Persistence & Storage"]
        REDIS[("Redis / Upstash")]
        MONGO[("MongoDB")]
        QDRANT[("Qdrant Vector DB")]
        S3[("AWS S3")]
    end

    subgraph External["External AI & Payment Providers"]
        FB["Firebase Auth"]
        GROQ["Groq (Llama 3.3 70B)"]
        GEM["Google Gemini 1.5 Flash"]
        OR["OpenRouter (DeepSeek Chat)"]
        TAV["Tavily Web Search"]
        RZP["Razorpay Payments"]
    end

    Browser --> FE
    FE -->|"HTTPS + Cookie (withCredentials)"| GW

    GW -->|"/api/auth/*"| AUTH
    GW -->|"/api/chat/* (x-user-id)"| CHAT
    GW -->|"/api/agent/* (x-user-id)"| AGENT
    GW -->|"/api/billing/* (x-user-id)"| BILL
    GW -->|"/api/me"| GW

    GW --> REDIS
    AUTH --> REDIS
    AUTH --> MONGO
    AUTH --> FB

    CHAT --> MONGO

    AGENT --> REDIS
    AGENT --> MONGO
    AGENT -->|"save-message"| CHAT
    AGENT -->|"deduct-credits"| AUTH
    AGENT --> QDRANT
    AGENT --> S3
    AGENT --> GROQ
    AGENT --> GEM
    AGENT --> OR
    AGENT --> TAV

    BILL --> MONGO
    BILL -->|"update-plan"| AUTH
    BILL --> RZP
```

---

## 2. Service Responsibilities & Ports

| Service | Path | Default Port | Responsibilities | Datastores |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend** | `frontend/` | `5173` | React 19 UI, Redux Toolkit state (`user`, `conversation`, `message`), Monaco code/artifact viewer, Firebase Google login, Razorpay checkout drawer | â€” |
| **API Gateway** | `backend/gateway/` | `8000` | CORS policy with credentials, Morgan logging, cookie-based session verification (`protect`), `x-user-id` header injection, HTTP proxying | Redis |
| **Auth Service** | `backend/services/auth/` | `8001` | Google/Firebase token login, guest user creation, Redis session lifecycle, user credit deduction & plan upgrades | MongoDB (`auth`), Redis |
| **Chat Service** | `backend/services/chat/` | `8002` | Conversation CRUD (create, list, rename/update), message history persistence (text, images, artifacts) | MongoDB (`chat`) |
| **Agent Service** | `backend/services/agent/` | `8003` | Multipart file upload (`multer`), LangGraph intent router, 8 specialized AI agents, per-agent rate limiting, short-term memory cache, S3 & Qdrant integration | MongoDB (`agent`), Redis, Qdrant, AWS S3 |
| **Billing Service** | `backend/services/billing/` | `8004` | Subscription plan catalog (`free`, `starter`, `pro`), Razorpay order creation, HMAC-SHA256 signature verification, payment records | MongoDB (`billing`) |

---

## 3. Authentication & Request Authorization Flow

1. **Session Creation (`POST /api/auth/google-login` or `POST /api/auth/guest-login`)**:
   - Auth Service creates or updates the `User` record in MongoDB (default `100` free credits).
   - Generates a UUID `sessionId`, stores `user-session-<userId>` and `session-<sessionId>` in Redis with a 7-day TTL, and sets an `httpOnly` `session` cookie (`SameSite=Lax` locally, `SameSite=None; Secure` in production).
2. **Gateway Protection (`protect` middleware)**:
   - Reads `req.cookies.session` and looks up `session-<sessionId>` in Redis.
   - Returns `400` if missing or expired; otherwise attaches `req.user` and forwards requests via `proxyWithHeader` with `x-user-id: req.user.userId`.
3. **Bootstrap on Frontend Load**:
   - `App.jsx` calls `GET /api/me`. If no valid session cookie exists, `getCurrentUser` falls back to `POST /api/auth/guest-login` to establish a guest session automatically.

```mermaid
sequenceDiagram
    participant U as Frontend
    participant G as Gateway (:8000)
    participant R as Redis
    participant A as Auth Service (:8001)
    participant S as Protected Service

    U->>G: POST /api/auth/guest-login (or google-login)
    G->>A: Proxy auth request
    A->>R: SET session-<uuid> (TTL 7d)
    A-->>U: Set-Cookie: session=<uuid>; HttpOnly
    U->>G: POST /api/agent/chat (Cookie: session=<uuid>)
    G->>R: GET session-<uuid>
    R-->>G: User session JSON
    G->>S: Proxy with header x-user-id
    S-->>U: JSON Response
```

---

## 4. LangGraph Multi-Agent Orchestration (`backend/services/agent`)

### 4.1 Graph Topology

```mermaid
flowchart TD
    Start(["__start__"]) --> Router["router node"]
    Router -->|"explicit or chat"| Chat["chatAgent"]
    Router -->|"search"| Search["searchAgent"]
    Router -->|"coding"| Coding["codingAgent"]
    Router -->|"pdf"| PdfGen["pdfAgent"]
    Router -->|"ppt"| PptGen["pptAgent"]
    Router -->|"vision"| Vision["visionAgent"]
    Router -->|"file: application/pdf"| PdfRag["pdfRagAgent"]
    Router -->|"file: image/*"| ImgAnalyze["imageAnalyzerAgent"]

    Search --> Chat
    Chat --> End(["__end__"])
    Coding --> End
    PdfGen --> End
    PptGen --> End
    Vision --> End
    PdfRag --> End
    ImgAnalyze --> End
```

### 4.2 Routing Priority (`graph/router.js`)

1. **Manual override**: If `state.agent` is explicitly set (and not `"auto"`), route directly to that node.
2. **File MIME inspection**:
   - `application/pdf` â†’ `pdfRag`
   - `image/*` â†’ `imageAnalyzer`
3. **LLM classification**: Calls `getModel("router")` to classify the prompt into one of `chat`, `search`, `coding`, `pdf`, `ppt`, or `vision`.
4. **Regex keyword fallback**: Used if no LLM key is available or the router call fails.

### 4.3 Specialized Agents & Cost/Rate Controls

| Agent | Purpose | Rate Limit (`config/agentLimit.js`) | Credit Cost (`auth.controller.js`) |
| :--- | :--- | :--- | :--- |
| `chat` | General conversation & synthesis (also receives `search` output) | `20 req / min` | `1` credit |
| `search` | Live web search via Tavily before handing off to `chat` | `5 req / min` | `5` credits |
| `coding` | Multi-file/code generation returned as previewable artifacts | `5 req / min` | `10` credits |
| `pdf` | Structured PDF generation (`pdfkit`) + S3 upload | `5 req / min` | `10` credits |
| `ppt` | PowerPoint slide deck generation (`pptxgenjs`) + S3 upload | `5 req / min` | `10` credits |
| `vision` | Image generation + S3/temp handling | `5 req / min` | `10` credits |
| `pdfRag` | PDF parsing (`pdf-parse`), chunking, embedding, Qdrant retrieval QA | Uses agent limit | `10` credits |
| `imageAnalyzer` | Multimodal image understanding | Uses agent limit | `10` credits |

---

## 5. Multi-Provider LLM Fallback & Memory

- **Provider Factory (`config/llmModels.js`)**:
  - **Groq**: `llama-3.3-70b-versatile`
  - **Google Gemini**: `gemini-1.5-flash`
  - **OpenRouter**: `deepseek/deepseek-chat`
  - Each agent has a prioritized fallback chain (e.g., `coding` prefers `OpenRouter â†’ Groq â†’ Gemini`; `imageAnalyzer` and `pdfRag` prefer `Gemini â†’ Groq â†’ OpenRouter`; `chat`/`router`/`search` prefer `Groq â†’ Gemini â†’ OpenRouter`).
- **Conversation Memory (`config/memory.js`)**:
  - Caches the last **20** messages per `conversationId` in Redis (`messages-<conversationId>`, 24h TTL on cold hydrate from Chat Service).
- **Message Persistence (`controllers/agent.controller.js`)**:
  - Persists both user prompts and assistant responses (including `images` and `artifacts`) asynchronously via `CHAT_SERVICE/save-message`.

---

## 6. Billing & Credits Architecture (`backend/services/billing`)

| Plan ID | Name | Amount (INR) | Credits | Validity |
| :--- | :--- | :--- | :--- | :--- |
| `free` | Free | `0` | `100` | `30` days |
| `starter` | Starter | `199` | `500` | `30` days |
| `pro` | Pro | `499` | `1000` | `30` days |

1. `POST /api/billing/create` creates a Razorpay order and records a `Payment` document (`status: "created"`).
2. `POST /api/billing/verify` validates the HMAC-SHA256 signature (`razorpay_order_id|razorpay_payment_id` with `RAZORPAY_KEY_SECRET`), marks the payment `"paid"`, and calls `AUTH_SERVICE/update-plan` to add credits, update `plan`, and refresh the Redis session payload.

---

## 7. Deployment Architecture

- **Frontend (`vercel.json`, `frontend/vercel.json`)**: Deployed as a Vite SPA on **Vercel** (`https://algorift--ai.vercel.app`) with SPA rewrite rules and `VITE_SERVER_URL` pointing to the live Railway Gateway URL (`https://backend-production-756140fb.up.railway.app`).
- **Backend (`backend/Dockerfile`, `backend/start-prod.js`, `render.yaml`, `backend/docker-compose.prod.yml`)**:
  - **Railway Production (`algoriftai`)**: Runs `backend` via `backend/Dockerfile` + `backend/start-prod.js` (exposing Gateway on `$PORT` and routing internally to `auth` on `18001`, `chat` on `18002`, `agent` on `18003`, `billing` on `18004`), backed by Railway managed **MongoDB** and **Redis** services with persistent volumes.
  - **Render / Multi-Container Compose**: Alternative multi-service deployment templates (`render.yaml`, `backend/docker-compose.prod.yml`) for deploying each microservice in its own container.
