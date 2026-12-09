# AlgoRiftAI â€” Artificial Intelligence Multi-Agent Platform

## Project Report

### A. Claude Prompt for Generating or Expanding This Report

```text
You are an academic technical-report writer and software architect. Using the project information below, create a polished college/university project report for AlgoRiftAI. Preserve the factual details and clearly distinguish implemented features from proposed enhancements. Do not invent database collections, API endpoints, test cases, screenshots, or performance results.

Project name: AlgoRiftAI
Project purpose: A multi-agent AI web platform for chat, internet search, coding assistance, PDF question answering, image analysis, image generation, PDF creation, and PowerPoint creation.
Frontend: React 19, Vite 8, Redux Toolkit, Tailwind CSS 4, Axios, Monaco Editor, React Markdown, Firebase client SDK, Lucide React, and Motion.
Backend: Node.js and Express 5 using an API gateway and separate Auth, Chat, Agent, and Billing microservices.
AI framework: LangChain and LangGraph.
LLM providers: Groq, Google Gemini, and OpenRouter, selected by the Agent service through provider fallback logic.
Databases and storage: MongoDB/Mongoose, Redis/Upstash, AWS S3, and Qdrant for vector search/RAG.
Payments: Razorpay.
Authentication: Firebase Authentication, guest login, secure cookies and gateway middleware.
Deployment: Vercel for frontend; Render or Railway for backend services; MongoDB Atlas; Upstash Redis; Docker Compose option.

Core workflow:
1. The user signs in with Google, logs in as guest, or has an existing session.
2. The frontend sends a request with an optional agent selection and optional file to the protected API gateway.
3. The gateway forwards the request and authenticated user ID to the Agent microservice.
4. A LangGraph router examines uploaded file MIME type, explicit agent selection, keywords, or an LLM classification.
5. The request is routed to Chat, Search, Coding, PDF, PPT, Vision, PDF RAG, or Image Analyzer.
6. Provider fallback, rate limits, credits, Redis memory, and MongoDB persistence are applied.
7. The response, artifacts, and images are returned to the frontend and saved in Chat.
8. Billing creates a Razorpay order and verifies its signature before adding credits or updating the plan.

Generate the following sections:
1. Cover Page
2. Certificate/Declaration (with placeholders for institute name, guide name, student name, roll number, and date)
3. Acknowledgement
4. Abstract
5. Table of Contents
6. Introduction
7. Basic Concepts and Literature Survey
8. System Architecture and Database Design
9. System Implementation and Technical Modules
10. Software Description and Algorithms/Workflows
11. Testing Methodology and Results
12. Problem Statement, Existing-System Comparison, and Proposed Solution
13. Conclusion and Future Scope
14. References
15. Appendices: Tech Stack, API Overview, Environment Variables, Screenshots Guide, and Viva Questions

Use formal language suitable for submission, present diagrams in Mermaid or text, and include sample input/output descriptions where useful. Do not fabricate implementation evidence or numerical benchmark results. Add a testing-results column stating â€œverified if project execution and automated tests are available; otherwise to be tested.â€ End with the exact suggested title page title: â€œAlgoRiftAI â€” Intelligent Multi-Agent AI Platformâ€.
```

---

## Cover Page

**Project Title:** AlgoRiftAI â€” Intelligent Multi-Agent AI Platform

**Submitted by:** ______________________________  
**Roll Number / Registration Number:** ______________________________  
**Guide/Supervisor:** ______________________________  
**Department:** ______________________________  
**Institute/University:** ______________________________  
**Academic Year:** ______________________________  
**Submission Date:** ______________________________

---

## Certificate

This is to certify that the project report entitled **â€œAlgoRiftAI â€” Intelligent Multi-Agent AI Platformâ€** submitted by ______________________________ in partial fulfilment of the requirements is a record of the project work carried out under my supervision.

**Guide Signature:** ____________________  
**Head of Department Signature:** ____________________  
**Date:** ____________________

## Declaration

I hereby declare that this project report and the associated implementation are my work. All external libraries, APIs, documentation, and third-party resources used have been acknowledged where applicable.

**Student Signature:** ____________________  
**Date:** ____________________

---

## Acknowledgement

I sincerely thank my project guide, faculty members, department, and institution for their support and guidance. I also acknowledge the developers of React, Node.js, Express, MongoDB, Redis, LangChain, LangGraph, Firebase, Razorpay, Groq, Google Gemini, OpenRouter, AWS, and the associated open-source communities whose technologies made this project possible.

---

## Abstract

AlgoRiftAI is an intelligent, web-based, multi-agent application designed to provide access to several AI capabilities through one unified interface. The platform combines general conversation, current-information search, code generation and debugging assistance, PDF document question answering, image analysis, image generation, PDF generation, and presentation-generation workflows. It uses a React single-page frontend and a Node.js microservice backend protected by a gateway. LangGraph is used to route a user request to the most suitable specialized agent. The system also supports user authentication, conversation history, generated artifacts, file uploads, usage credits, rate limiting, subscriptions or plans, and Razorpay payment processing. MongoDB stores durable application data, Redis supports rate limiting and short-term conversation memory, Qdrant supports vector retrieval for document RAG, and AWS S3 stores uploaded/generated objects where configured. The architecture separates concerns and allows individual services or agents to be added without changing the complete platform.

**Keywords:** Multi-Agent System, Large Language Models, LangGraph, Retrieval-Augmented Generation, React, Node.js, Microservices, MongoDB, Redis, AI Coding Assistant.

---

## 1. Introduction

### 1.1 Project Overview

Users increasingly require conversational assistance for general questions, web research, software development, document understanding, image analysis, and document creation. Existing tools are often provided as separate applications with different interfaces and workflows. AlgoRiftAI proposes a unified platform in which a central router identifies user intent and transfers the request to a specialized agent. The frontend presents chat, file attachment, conversation history, generated code, images, PDFs, presentations, previews, login, plans, and billing.

### 1.2 Problem Statement

The project addresses the following problems:

1. Users must repeatedly switch between different AI tools for coding, search, document analysis, and general conversation.
2. General-purpose chat systems may not reliably select the correct processing workflow.
3. Uploaded PDF and image content require specialized handling.
4. AI features must be secured, usage-limited, credited, and associated with authenticated users.
5. Conversation context and generated artifacts must be persisted and restored.
6. Providers can fail or reach limits, so the application needs model-provider fallback logic.

### 1.3 Objectives

- Provide a secure, responsive AI assistant interface.
- Implement automatic and manual agent routing.
- Support text, image, and PDF inputs.
- Generate code artifacts that can be viewed and previewed.
- Generate PDFs, presentations, images, and textual responses.
- Maintain users, conversations, messages, plans, credits, and payments.
- Apply Redis-based per-agent rate limits.
- Implement provider fallback and a coding-agent fallback response.
- Store and retrieve PDF content using embeddings and vector search.

### 1.4 Scope

The implemented scope includes authentication, guest access, chat sessions, agent routing, specialized agents, message persistence, artifacts, billing, usage limits, Redis memory, model configuration, file processing, cloud deployment configuration, and provider-backed generation. Voice interaction, payment webhooks, advanced production observability, mobile applications, and enterprise role management are future scope areas.

---

## 2. Basic Concepts and Literature Survey

### 2.1 Large Language Models

Large Language Models (LLMs) generate natural-language or structured output based on a prompt. AlgoRiftAI configures Groq, Gemini, and OpenRouter models and applies provider fallback according to agent type.

### 2.2 Prompt Engineering and Intent Classification

The platform uses structured prompts for routing and agent-specific tasks. The Coding agent classifies requests into generation, review, explanation, debugging, optimization, conversion, and documentation intents. Strict JSON output instructions are used for generated project files.

### 2.3 AI Agents

An agent is a processing workflow focused on a bounded task. AlgoRiftAI implements chat, search, coding, PDF, PowerPoint, vision, PDF-RAG, and image-analysis agents.

### 2.4 LangGraph Workflow

LangGraph represents the agent pipeline as a state graph with a router node and specialized nodes. Conditional edges direct execution to the selected agent. This makes routing visible and extensible.

### 2.5 Retrieval-Augmented Generation

For PDF RAG, the document is split into chunks, converted to embeddings, stored in a vector database, and retrieved for relevant context before generation. This helps the model answer with document-specific information instead of relying only on training data.

### 2.6 Microservices Architecture

Independent Auth, Chat, Agent, and Billing services reduce coupling. An API gateway provides a common public entry point and authentication boundary.

### 2.7 Existing Work and Comparison

| Requirement | Traditional Separate Tools | AlgoRiftAI |
|---|---|---|
| General chat | Different chat applications | Unified chat interface |
| Coding | Separate IDE or coding assistant | Coding agent and artifact preview |
| PDF understanding | Manual reading or separate PDF tool | PDF upload with RAG |
| Search | Separate browser/AI search | Search agent in the same workflow |
| Presentation/PDF creation | Manual office tools | Dedicated generation agents |
| User and usage control | Tool-specific accounts | Shared user, credit, plan, and rate-limit system |

---

## 3. System Architecture and Database Design

### 3.1 Architecture Diagram

```mermaid
flowchart LR
    U[Browser User] --> F[React + Vite Frontend]
    F --> G[Express API Gateway]
    G --> A[Authentication Service]
    G --> C[Chat Service]
    G --> AG[Agent Service]
    G --> B[Billing Service]

    AG --> LG[LangGraph Router]
    LG --> CHAT[Chat Agent]
    LG --> SEARCH[Search Agent]
    LG --> CODE[Coding Agent]
    LG --> PDF[PDF Agent / PDF RAG]
    LG --> PPT[PPT Agent]
    LG --> IMG[Vision / Image Analyzer]

    AG --> LLM[Groq / Gemini / OpenRouter]
    AG --> TAV[Tavily Search]
    AG --> QD[(Qdrant)]
    AG --> S3[(AWS S3)]

    A --> MD[(MongoDB)]
    C --> MD
    AG --> MD
    B --> MD
    G --> R[(Redis)]
    A --> R
    C --> R
    AG --> R
    B --> RZ[Razorpay]
```

### 3.2 Frontend Architecture

The frontend uses React components, Redux Toolkit slices, feature API functions, and reusable Axios configuration. Primary Redux stores cover users, conversations, and messages.

### 3.3 Backend Services

- **API Gateway:** CORS, cookies, logging, protected proxy routing, and authenticated user-header forwarding.
- **Authentication Service:** Firebase identity verification, guest login, user records, plan and credit updates.
- **Chat Service:** Conversation and message operations.
- **Agent Service:** Router graph, specialized agents, memory, model provider selection, uploads, artifacts, rate limits, and document handling.
- **Billing Service:** Razorpay orders, signature verification, payment records, and plan updates.

### 3.4 MongoDB Schema

#### User

| Field | Type | Purpose |
|---|---|---|
| firebaseUid | String, unique | External identity |
| name | String | Display name |
| email | String | Account email |
| avatar | String | Profile image |
| plan | String, default free | Subscription plan |
| credits | Number, default 100 | Current credits |
| totalCredits | Number, default 100 | Plan-provisioned credits |
| planExpiresAt | Date | Optional expiration |

#### Conversation

| Field | Type | Purpose |
|---|---|---|
| title | String | Conversation title |
| userId | String | Owning user |
| timestamps | Date fields | Creation/update tracking |

#### Message

| Field | Type | Purpose |
|---|---|---|
| conversationId | ObjectId | Related conversation |
| role | user/assistant | Message source |
| content | String | Text response |
| images | String array | Generated image URLs/data references |
| artifacts | Artifact array | Generated project/documents |

Artifact fields are `id`, `type`, `title`, and a list of `{name, content}` files.

#### Payment

| Field | Type | Purpose |
|---|---|---|
| userId | String | Paying user |
| orderId | String | Razorpay order identifier |
| paymentId | String | Razorpay payment identifier |
| amount | Number | Order amount |
| currency | String, default INR | Order currency |
| credits | Number | Credits purchased |
| plan | String | Selected plan |
| status | created/paid/failed | Payment lifecycle |

### 3.5 Redis and Qdrant

Redis stores short-term conversation history and per-user, per-agent request counters. Redis keys follow the form `rate:<userId>:<agent>` and expire after 60 seconds. Qdrant stores vector representations used by PDF retrieval workflows. AWS S3 stores uploaded and generated objects where the relevant service configuration is present.

---

## 4. System Implementation and Technical Modules

### 4.1 Authentication Module

The user can sign in with Google/Firebase or continue as guest. The gateway authenticates protected requests, extracts the user identity, and forwards an internal `x-user-id` header to downstream services.

### 4.2 Conversation Module

Users can create conversations, obtain recent conversations sorted by update time, rename them, save assistant/user messages, and retrieve message history.

### 4.3 Agent Routing Module

Routing uses this priority:

1. Explicit agent selection if supplied.
2. PDF upload routing to PDF RAG.
3. Image upload routing to Image Analyzer.
4. Model-based intent classification.
5. Keyword-based fallback classification.

### 4.4 Agent Modules

| Module | Responsibility |
|---|---|
| Chat | General conversation |
| Search | Internet/current-information responses |
| Coding | Code and project generation, review, explanation, debugging, optimization, conversion, documentation |
| PDF | PDF document creation |
| PDF RAG | Question answering over uploaded PDFs |
| PPT | PowerPoint presentation generation |
| Vision | Image generation |
| Image Analyzer | Uploaded-image interpretation |

### 4.5 Coding Module

The Coding agent checks usage limits, selects a coding model, identifies request intent, and sends a structured generation prompt. Generated projects are expected as JSON containing file names and contents. It also supports Markdown responses for non-generation coding intents. If model output or provider access fails, it returns a complete HTML/CSS/JavaScript interactive fallback project.

### 4.6 Credit, Plan, and Billing Module

The Agent service checks limits in Redis and deducts credits for successful operations implemented by the relevant agents. Billing creates a Razorpay order, stores it in MongoDB, and verifies the `razorpay_order_id|razorpay_payment_id` HMAC-SHA256 signature before activating the plan and credits.

### 4.7 File and Artifact Module

Multer handles uploaded files, S3 utilities support cloud storage when configured, and messages support artifact objects containing generated files. The frontend code panel and preview functionality present these files to the user.

---

## 5. Software Description and Algorithms/Workflow

### 5.1 Technology Stack

| Area | Technology |
|---|---|
| Frontend | React 19, Vite 8, Redux Toolkit, Tailwind CSS 4 |
| UI | Monaco Editor, React Markdown, Lucide icons, Motion |
| HTTP | Axios, Express 5 |
| Backend | Node.js, ES Modules |
| AI workflow | LangChain, LangGraph |
| LLMs | Groq Llama 3.3 70B, Google Gemini, OpenRouter DeepSeek Chat |
| Search | Tavily |
| Database | MongoDB with Mongoose |
| Cache | Redis or Upstash Redis |
| Vector database | Qdrant |
| Storage | AWS S3 |
| Authentication | Firebase Admin and Firebase Client SDK |
| Billing | Razorpay |
| Deployment | Vercel, Render, Railway, Docker Compose |

### 5.2 Main Request Workflow

```text
Browser request
  -> API Gateway authentication
  -> Proxy to Agent service
  -> Save user message
  -> LangGraph router
  -> Intent classification and fallback
  -> Specialized agent
  -> Provider API / document retrieval / file generation
  -> Redis memory update
  -> Save assistant response and artifacts
  -> Return JSON to frontend
```

### 5.3 Routing Algorithm

```text
INPUT: prompt, explicit agent, optional uploaded file
IF explicit agent is present and not "auto": return explicit agent
IF uploaded file is PDF: return pdfRag
IF uploaded file is image: return imageAnalyzer
LOWERCASE prompt
IF keyword pattern matches coding intent: return coding
ELSE IF presentation keywords: return ppt
ELSE IF PDF generation keywords: return pdf
ELSE IF image generation keywords: return vision
ELSE IF latest/current-information keywords: return search
ELSE TRY LLM routing
IF valid LLM route exists: return route
ELSE return keyword result or chat
```

### 5.4 PDF RAG Algorithm

```text
1. Receive uploaded PDF.
2. Extract or parse document text.
3. Split text into chunks.
4. Generate embeddings.
5. Store chunks and embeddings in Qdrant.
6. Embed the user question.
7. Retrieve the most relevant chunks.
8. Add retrieved context to the model prompt.
9. Generate an answer constrained by the selected context.
10. Return the answer and persist the message.
```

### 5.5 Coding Generation Algorithm

```text
1. Validate agent-level usage limits.
2. Select a coding model provider.
3. Classify the request intent.
4. For generation, request a JSON project containing file objects.
5. Remove supported Markdown code fences if present.
6. Parse JSON.
7. Deduct credits after successful generation.
8. Package files as a Project artifact.
9. If provider/model/JSON processing fails, use fallback project generation.
```

### 5.6 Payment Verification Algorithm

```text
EXPECTED = HMAC_SHA256(RAZORPAY_KEY_SECRET,
                       orderId + "|" + paymentId)
IF EXPECTED differs from submitted signature: reject payment
FIND payment record using orderId
IF not found: return not found
UPDATE status to paid
SEND plan and credit update to authentication service
RETURN payment verified
```

---

## 6. Testing Results

### 6.1 Testing Approach

The project should be tested using unit, integration, API, UI, security, and deployment testing. Because the repository currently contains no configured automated test script (`backend/package.json` has no active backend test suite), only frontend build/lint setup is present and external services/keys may be required, final runtime numbers should be recorded after execution rather than inferred.

### 6.2 Proposed Test Cases and Results

| Test Case | Input/Scenario | Expected Result | Observed Result |
|---|---|---|---|
| Guest login | Select Continue as Guest | Guest user is created/authenticated | To be verified in running environment |
| Google login | Complete Firebase Google sign-in | User record and session created | To be verified |
| Protected route | Request without session | Access denied/redirected | To be verified |
| Chat agent | General question | Text response returned and saved | To be verified |
| Search agent | Latest-information query | Search workflow invoked | Requires valid search provider and key |
| Coding agent generation | â€œCreate a responsive calculatorâ€ | HTML/CSS/JavaScript artifact returned | To be verified |
| Coding agent fallback | No model API key | Valid fallback project returned | Implemented; runtime to verify |
| PDF upload | Upload valid PDF | PDF is routed to PDF RAG | Requires PDF and vector configuration |
| Image upload | Upload image | Image is routed to Image Analyzer | Requires Gemini/other configured provider |
| Rate limit | Exceed agent limit in one minute | 429-style message and retry time | Requires running Redis |
| Create Razorpay order | Select valid plan | Order and payment record created | Requires Razorpay credentials |
| Signature verification | Valid/invalid payment signature | Valid accepted, invalid rejected | To be verified |
| Conversation persistence | Reload browser | Conversations/messages restored | To be verified |
| Frontend production build | Run `npm run build` | Optimized `dist` output is generated | Build was not executed by this report session; run locally |

### 6.3 Testing Commands

```powershell
# Frontend
cd frontend
npm install
npm run lint
npm run build
npm run dev

# Start infrastructure and services
cd ..
.\start-all.ps1
```

The start script starts Docker Compose, the frontend, gateway, Auth, Agent, Billing, and Chat processes. Services can also be started individually using the scripts in each service `package.json`.

---

## 7. Conclusion

AlgoRiftAI demonstrates how multiple AI capabilities can be combined into one secure multi-agent application. A central router identifies intent and forwards work to specialized LangGraph nodes. The system supports authenticated accounts, guest access, persistent chat, code previews and generated artifacts, document understanding, image processing, image generation, document generation, rate limits, credits, plans, and payment verification. The microservice architecture enables independent deployment and future expansion. However, runtime verification depends on MongoDB, Redis, provider API keys, optional S3/Qdrant configuration, Firebase credentials, and Razorpay credentials.

## 8. Future Scope

- Add automated unit, integration, end-to-end, and load tests.
- Add payment webhooks and idempotent payment processing.
- Add streaming responses and cancellable requests.
- Add Redis or database caching of model responses.
- Add team workspaces, role-based access control, and audit logs.
- Add persistent vector collections per user/document.
- Support additional programming frameworks and downloadable generated projects.
- Add conversation export, search, sharing, and conversation summarization.
- Add PWA/mobile support and offline fallback.
- Add observability, tracing, health checks, cost dashboards, and provider usage analytics.
- Add content moderation and output safety checks.
- Add accessibility testing and localization.
- Add Kubernetes or infrastructure-as-code deployment.

---

## References

1. React Documentation â€” https://react.dev/
2. Vite Documentation â€” https://vite.dev/
3. Redux Toolkit Documentation â€” https://redux-toolkit.js.org/
4. Node.js Documentation â€” https://nodejs.org/
5. Express.js Documentation â€” https://expressjs.com/
6. MongoDB and Mongoose Documentation â€” https://mongoosejs.com/
7. Redis Documentation â€” https://redis.io/docs/
8. LangChain.js and LangGraph.js Documentation â€” https://js.langchain.com/
9. Firebase Authentication Documentation â€” https://firebase.google.com/docs/auth
10. Razorpay Standard Checkout Documentation â€” https://razorpay.com/docs/payments/
11. AWS S3 Documentation â€” https://docs.aws.amazon.com/s3/
12. Qdrant Documentation â€” https://qdrant.tech/documentation/

---

## Appendix A: Environment Variables

Example variable groups used by the services include:

- MongoDB: `MONGODB_URI`
- Redis: `REDIS_URL`
- Gateway: `PORT`, `AUTH_SERVICE`, `CHAT_SERVICE`, `AGENT_SERVICE`, `BILLING_SERVICE`, `FRONTEND_URL`
- AI: `GROQ_API_KEY`, `GOOGLE_API_KEY`, `OPENROUTER_API_KEY`, `TAVILY_API_KEY`
- AWS: `AWS_REGION`, S3 bucket/configuration variables, and AWS credentials
- Qdrant: Qdrant URL/API configuration variables
- Firebase Admin: Firebase service credentials
- Razorpay: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`

Actual variable names should be confirmed from each service configuration file before deployment.

## Appendix B: Main API Endpoints

| Service | Endpoint | Function |
|---|---|---|
| Gateway | `GET /` | Health/message check |
| Gateway | `GET /api/me` | Current authenticated user |
| Auth | `/api/auth/*` | Authentication operations |
| Chat | `GET /api/chat/create-conversation` | Create conversation |
| Chat | `GET /api/chat/get-conversations` | List conversations |
| Chat | `POST /api/chat/update-conversation` | Rename conversation |
| Chat | `POST /api/chat/save-message` | Save a message |
| Chat | `GET /api/chat/get-messages/:conversationId` | Retrieve messages |
| Agent | `POST /api/agent/chat` | Run agent workflow; optional multipart file |
| Billing | `POST /api/billing/create` | Create Razorpay order |
| Billing | `POST /api/billing/verify` | Verify Razorpay signature |

## Appendix C: Suggested Viva Questions

1. Why did you use a microservice architecture?
2. How does LangGraph route requests?
3. What is the difference between keyword routing and LLM routing?
4. How does PDF RAG work?
5. Why are embeddings required in a vector database?
6. How does Redis enforce agent limits?
7. How are Firebase and MongoDB identities connected?
8. How is Razorpay payment verification implemented securely?
9. How do generated project artifacts reach the frontend?
10. What happens when a model provider fails or no API key exists?
11. What are the limitations of agent routing based on keywords?
12. How would you scale this system horizontally?
13. Why was LangGraph chosen instead of a simple conditional function?
14. How are credits deducted, and what consistency risks must be considered?
15. What improvements are required before production deployment?
