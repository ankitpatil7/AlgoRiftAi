# ðŸš€ AlgoRiftAI Production Deployment Guide
**Architecture**: Vercel (Frontend) + Render / Railway (Backend Microservices) + MongoDB Atlas & Upstash Redis (Databases)

---

## ðŸ—ï¸ Architecture Overview

```mermaid
graph LR
    User([User Browser]) -->|HTTPS| Vercel[Vercel Frontend\nReact + Vite]
    Vercel -->|API Requests| Gateway[Backend Gateway\nRender / Railway]
    
    subgraph Microservices
        Gateway --> Auth[Auth Service :8001]
        Gateway --> Chat[Chat Service :8002]
        Gateway --> Agent[Agent Service :8003]
        Gateway --> Billing[Billing Service :8004]
    end

    subgraph Cloud Databases
        Auth --> Mongo[(MongoDB Atlas)]
        Chat --> Mongo
        Agent --> Mongo
        Billing --> Mongo
        
        Gateway --> Redis[(Upstash Redis)]
        Auth --> Redis
        Chat --> Redis
        Agent --> Redis
    end
```

---

## Part 1: Free Cloud Databases (5 Minutes)

### 1. MongoDB Atlas (Free Cloud Database)
1. Go to [mongodb.com/cloud/atlas/register](https://www.mongodb.com/cloud/atlas/register) and create a free account.
2. Select **M0 Free Cluster** (512 MB free forever).
3. Under **Security**:
   - Add a database user (e.g. `algoriftadmin` with a password).
   - In **Network Access**, click **Add IP Address** &rarr; select **Allow Access from Anywhere** (`0.0.0.0/0`).
4. Click **Connect** &rarr; **Drivers** &rarr; Copy your connection string:
   ```text
   mongodb+srv://algoriftadmin:<password>@cluster0.abcde.mongodb.net/AlgoRiftAI?retryWrites=true&w=majority
   ```

### 2. Upstash Redis (Free Cloud Cache & Session Store)
1. Go to [console.upstash.com](https://console.upstash.com) and create a free account.
2. Click **Create Database** &rarr; name it `AlgoRiftAI-redis` &rarr; choose your region.
3. Copy the **Node.js ioredis connection string** (e.g. `rediss://default:xxxx@....upstash.io:6379`).

---

## Part 2: Deploy Backend to Railway or Render

### Option A: Railway (Fastest & Simplest)
1. Go to [railway.app](https://railway.app) and sign in with GitHub.
2. Click **New Project** &rarr; **Deploy from GitHub repo**.
3. Select your `AlgoRiftAI` repository.
4. Set the Root Directory to `backend` and use `docker-compose.prod.yml`.
5. In **Variables**, add:
   - `MONGODB_URI` = *(Your MongoDB Atlas URI from Part 1)*
   - `REDIS_URL` = *(Your Upstash Redis URL from Part 1)*
   - `FRONTEND_URL` = `https://your-app.vercel.app` (or `*`)
   - `GROQ_API_KEY` = `gsk_...` *(Optional, from console.groq.com)*
6. In the `gateway` service settings, click **Generate Domain** to get your public HTTPS URL:
   `https://AlgoRiftAI-gateway.up.railway.app`

### Option B: Render Blueprint
1. Go to [render.com](https://render.com) and log in.
2. Click **New** &rarr; **Blueprint** &rarr; select your GitHub repository.
3. Render will read [`render.yaml`](file:///c:/Users/ankit/Downloads/1.AlgoRiftAI/1.AlgoRiftAI/render.yaml) and automatically create:
   - `AlgoRiftAI-gateway` (Web service on port 8000)
   - `AlgoRiftAI-auth`
   - `AlgoRiftAI-chat`
   - `AlgoRiftAI-agent`
   - `AlgoRiftAI-billing`
4. Fill in `MONGODB_URI` and `REDIS_URL` in the environment prompt and click **Apply**.
5. Copy your live Gateway URL: `https://AlgoRiftAI-gateway.onrender.com`.

---

## Part 3: Deploy Frontend to Vercel

1. Go to [vercel.com/new](https://vercel.com/new) and click **Import** on your repository.
2. In **Project Settings**:
   - **Root Directory**: `frontend`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. In **Environment Variables**, add:
   - `VITE_SERVER_URL` = Your backend Gateway URL from Part 2:
     ```text
     https://AlgoRiftAI-gateway.up.railway.app
     ```
     *(or `https://AlgoRiftAI-gateway.onrender.com`)*
4. Click **Deploy**!
5. Within 60 seconds, your site is live at:
   `https://your-project.vercel.app`

---

## âœ… Deployment Checklist

- [x] [`frontend/vercel.json`](file:///c:/Users/ankit/Downloads/1.AlgoRiftAI/1.AlgoRiftAI/frontend/vercel.json) created for SPA client routing.
- [x] [`render.yaml`](file:///c:/Users/ankit/Downloads/1.AlgoRiftAI/1.AlgoRiftAI/render.yaml) created for multi-service Render deployment.
- [x] [`backend/docker-compose.prod.yml`](file:///c:/Users/ankit/Downloads/1.AlgoRiftAI/1.AlgoRiftAI/backend/docker-compose.prod.yml) created for Dockerized production stack.
- [x] Gateway updated with cross-origin credentials and dynamic Vercel domain CORS support.
- [x] Auth service updated with production `SameSite=None; Secure` cross-site cookie support.
