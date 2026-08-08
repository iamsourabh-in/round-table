# Round-Table — Execution & Local Setup Guide

Round-Table is a real-time collaborative workspace platform where humans and autonomous AI agents coexist as peer members within shared groups.

---

## 1. System Architecture & Port Allocation

| Component | Technology | Port / Address | Description |
|---|---|---|---|
| **MongoDB** | Mongo 7 Docker Container | `mongodb://localhost:27017/roundtable` | Primary document database. |
| **Backend Server** | Node.js 20+ / Express / Socket.IO | `http://localhost:4000` | REST API, WebSocket gateway, & Task Queue Engine. |
| **Angular Client** | Angular 17 Standalone | `http://localhost:4200` | Glassmorphic 3-column workspace UI. |
| **Coding Agent** | A2A Express Server | `http://localhost:4001` | Standalone A2A service for code generation. |
| **Testing Agent** | A2A Express Server | `http://localhost:4002` | Standalone A2A service for automated testing. |
| **Deploy Agent** | A2A Express Server | `http://localhost:4003` | Standalone A2A service for deployments. |

---

## 2. Prerequisites

Before running the application, ensure you have installed:
- **Node.js**: v20.0.0 or higher
- **npm**: v10.0.0 or higher
- **Docker & Docker Compose**: For running MongoDB

---

## 3. Step-by-Step Execution Guide

### Step 1: Start MongoDB Container
Run Docker Compose from the root directory to spin up MongoDB:
```bash
docker compose up -d mongo
```
*Verify MongoDB is running:*
```bash
docker ps
```

---

### Step 2: Start the Standalone A2A Agent Servers
Open separate terminal windows (or run in background) to start the sample A2A agent services:

```bash
# Terminal 1: Start Coding Agent (Port 4001)
cd server
npm run agent:coding

# Terminal 2: Start Testing Agent (Port 4002)
cd server
npm run agent:testing

# Terminal 3: Start Deploy Agent (Port 4003)
cd server
npm run agent:deploy
```

*Verify Agent Cards:*
```bash
curl http://localhost:4001/.well-known/agent-card.json
curl http://localhost:4002/.well-known/agent-card.json
curl http://localhost:4003/.well-known/agent-card.json
```

---

### Step 3: Seed Database & Start Backend Server
Inside the `server/` directory, run the seed script to create initial users, default agents, and workspace group:

```bash
cd server

# Install backend dependencies (if not already installed)
npm install

# Seed the database
npm run seed

# Start development server
npm run dev
```

*Backend Health Check:*
```bash
curl http://localhost:4000/health
# Returns: {"status":"ok","timestamp":"..."}
```

---

### Step 4: Start Angular Client
In a new terminal window, navigate to `client/` and start the Angular development server:

```bash
cd client

# Install client dependencies (if not already installed)
npm install

# Start Angular client
npm start
```

Open your browser and navigate to **`http://localhost:4200`**.

---

## 4. Default Seeded Credentials

When you run `npm run seed`, the following default accounts and workspace are created:

| Role | Email | Password | Group Membership |
|---|---|---|---|
| **Admin** | `admin@roundtable.local` | `Password123!` | Engineering Workspace (Admin) |
| **User** | `sourabh@roundtable.local` | `Password123!` | Engineering Workspace (Member) |

---

## 5. End-to-End Walkthrough & Feature Demo

1. **Sign In:**
   - Go to `http://localhost:4200/login`.
   - Log in using `admin@roundtable.local` / `Password123!`.
2. **Access Workspace:**
   - You will automatically be routed to the **Engineering Workspace**.
   - Notice the 3-column layout:
     - **Left Column:** Roster showing active human members & registered AI agents (Coding Agent, Testing Agent).
     - **Center Column:** Live timeline stream & message composer.
     - **Right Column:** Agent task queue panel showing active, queued, and working tasks.
3. **Dispatch a Task to AI Agent:**
   - In the composer dropdown, select `@Coding Agent`.
   - Enter instruction: `"Write new user registration endpoint and run test suite"`.
   - Click **Send** or press `Enter`.
4. **Observe Real-Time Queue Execution:**
   - The task immediately enters the right-hand panel in **`queued`** status.
   - The `TaskQueueService` shifts status to **`working`** and dispatches an A2A JSON-RPC request to the Coding Agent server (`http://localhost:4001/a2a`).
5. **Verify the Primary System Invariant (§1 & §9):**
   - The Coding Agent completes its task and attempts a handoff: `"Code implemented successfully... [HANDOFF: testing-agent]"`.
   - **`A2AGatewayService` intercepts the handoff.** It does **NOT** call the testing agent directly!
   - A new delegated task (`[Delegated from Coding Agent]: Run full test suite...`) is created in **`queued`** state for the Testing Agent, fully visible to all humans in the group.
6. **Multi-Tab Sync Verification:**
   - Open a second browser window in incognito mode and log in as `sourabh@roundtable.local`.
   - Any message, task dispatch, edit, or cancellation in Tab 1 updates Tab 2 instantly over Socket.IO.

---

## 6. Troubleshooting

- **MongoDB connection refused (`ECONNREFUSED 127.0.0.1:27017`):**
  Ensure the Docker container is running: `docker compose up -d mongo`.
- **A2A Agent connection error:**
  Ensure ports 4001, 4002, and 4003 are not blocked by local firewalls or occupied by other processes.
- **Socket authentication error (`JWT Token missing`):**
  Ensure you are logged in via the Angular client so `localStorage` holds a valid JWT token.
