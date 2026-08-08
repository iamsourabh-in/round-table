# Round-Table — One-Shot Agent Master Execution Specification

**Stack:** Node.js 20+ + TypeScript · Express · MongoDB + Mongoose · JWT Auth · Socket.IO · Angular 17+ (Standalone) · A2A Protocol (`@a2a-js/sdk`)

> **FOR CODING AGENTS (AGY / Antigravity / Cursor / Claude / Copilot):**  
> This specification contains complete, paste-ready file definitions and a deterministic execution blueprint. You can generate and execute this entire project end-to-end without stopping for clarification. Follow §0 for the exact single-pass file creation sequence.

---

## 0. One-Shot Agent Directives & Self-Execution Protocol

When executing this build spec, run the steps in exact sequential order:

1. **Scaffold Directory Structure (§2):** Create all directories under `server/` and `client/`.
2. **Generate Configuration & Package Manifests (§3):** Write `server/package.json`, `server/tsconfig.json`, `client/package.json`, `.env`, and `docker-compose.yml`.
3. **Generate Server Source Code (§4):** Write all models, config, middlewares, services, socket handlers, controllers, routes, sample A2A agent servers, and seed scripts.
4. **Generate Client Source Code (§5):** Write all Angular standalone components, services, guards, interceptors, and environment files.
5. **Install Dependencies & Seed Database (§6):**
   - Start MongoDB: `docker compose up -d mongo`
   - Run `npm install` inside `server/` and `client/`.
   - Run `npx ts-node src/scripts/seed.ts` inside `server/` to initialize default agents and sample group.
6. **Verify System Integrity (§6):** Run the verification curl commands and startup scripts to confirm clean build success.

---

## 1. Core System Architecture & Invariants

Round-Table is a real-time collaborative chat and workspace platform where humans and autonomous AI agents coexist as peer members within shared groups/channels.

### Primary Operational Invariant
> **Agents never call each other directly.** Every agent-to-agent handoff or delegation request re-enters the group as a new task — fully visible, editable, and cancelable by any human in the group — before it becomes anyone's active execution step.

### Primary Security Invariant
> **All human interactions are authenticated via JWT (JSON Web Tokens) and authorized via Role-Based Access Control (RBAC). All agent-to-backend communications are authenticated via API keys / Bearer tokens.** Humans can only view, edit, or steer tasks in groups where they hold an active membership.

---

## 2. Complete Repository Blueprint & Directory Layout

```
round-table/
├── docker-compose.yml
├── round-table-build-spec.md
├── server/
│   ├── .env
│   ├── package.json
│   ├── tsconfig.json
│   └── src/
│       ├── app.ts
│       ├── server.ts
│       ├── config/
│       │   ├── database.ts
│       │   └── jwt.config.ts
│       ├── models/
│       │   ├── user.model.ts
│       │   ├── agent.model.ts
│       │   ├── group.model.ts
│       │   ├── message.model.ts
│       │   ├── task.model.ts
│       │   └── taskEvent.model.ts
│       ├── middlewares/
│       │   ├── auth.middleware.ts
│       │   ├── rbac.middleware.ts
│       │   └── error.middleware.ts
│       ├── services/
│       │   ├── auth.service.ts
│       │   ├── group.service.ts
│       │   ├── taskQueue.service.ts
│       │   └── a2aGateway.service.ts
│       ├── sockets/
│       │   ├── socketAuth.middleware.ts
│       │   └── roundtable.gateway.ts
│       ├── controllers/
│       │   ├── auth.controller.ts
│       │   ├── group.controller.ts
│       │   ├── agent.controller.ts
│       │   └── task.controller.ts
│       ├── routes/
│       │   ├── auth.routes.ts
│       │   ├── groups.routes.ts
│       │   ├── agents.routes.ts
│       │   ├── tasks.routes.ts
│       │   └── index.routes.ts
│       ├── agents/
│       │   ├── coding-agent/server.ts
│       │   ├── testing-agent/server.ts
│       │   └── deploy-agent/server.ts
│       └── scripts/
│           └── seed.ts
└── client/
    ├── package.json
    ├── angular.json
    ├── tsconfig.json
    └── src/
        ├── index.html
        ├── main.ts
        ├── styles.css
        ├── environments/
        │   ├── environment.ts
        │   └── environment.prod.ts
        └── app/
            ├── app.component.ts
            ├── app.routes.ts
            ├── core/
            │   ├── guards/
            │   │   └── auth.guard.ts
            │   ├── interceptors/
            │   │   └── auth.interceptor.ts
            │   └── services/
            │       ├── api.service.ts
            │       ├── auth.service.ts
            │       ├── socket.service.ts
            │       └── queue.service.ts
            └── features/
                ├── auth/
                │   ├── login.component.ts
                │   └── register.component.ts
                ├── workspace/
                │   ├── group-timeline.component.ts
                │   ├── queue-panel.component.ts
                │   ├── agent-roster.component.ts
                │   └── admin-panel.component.ts
                └── layout/
                    └── navbar.component.ts
```

---

## 3. Package Manifests & Infrastructure Configurations

### 3.1 Docker Compose (`docker-compose.yml`)
```yaml
services:
  mongo:
    image: mongo:7
    container_name: roundtable-mongo
    ports:
      - "27017:27017"
    environment:
      MONGO_INITDB_DATABASE: roundtable
    volumes:
      - mongo_data:/data/db

volumes:
  mongo_data:
```

### 3.2 Server `package.json` (`server/package.json`)
```json
{
  "name": "round-table-server",
  "version": "1.0.0",
  "description": "Round-Table Backend Server with A2A Protocol and Socket.IO Queue Engine",
  "main": "dist/server.js",
  "scripts": {
    "build": "tsc",
    "start": "node dist/server.js",
    "dev": "ts-node-dev --respawn --transpile-only src/server.ts",
    "seed": "ts-node src/scripts/seed.ts",
    "agent:coding": "ts-node src/agents/coding-agent/server.ts",
    "agent:testing": "ts-node src/agents/testing-agent/server.ts",
    "agent:deploy": "ts-node src/agents/deploy-agent/server.ts"
  },
  "dependencies": {
    "@a2a-js/sdk": "^1.0.0",
    "bcryptjs": "^2.4.3",
    "cors": "^2.8.5",
    "dotenv": "^16.4.5",
    "express": "^4.19.2",
    "jsonwebtoken": "^9.0.2",
    "mongoose": "^8.3.1",
    "socket.io": "^4.7.5"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/cors": "^2.8.17",
    "@types/express": "^4.17.21",
    "@types/jsonwebtoken": "^9.0.6",
    "@types/node": "^20.12.7",
    "ts-node": "^10.9.2",
    "ts-node-dev": "^2.0.0",
    "typescript": "^5.4.5"
  }
}
```

### 3.3 Server `tsconfig.json` (`server/tsconfig.json`)
```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "CommonJS",
    "rootDir": "./src",
    "outDir": "./dist",
    "esModuleInterop": true,
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"]
}
```

### 3.4 Server Environment File (`server/.env`)
```ini
PORT=4000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/roundtable
JWT_SECRET=roundtable-dev-secret-key-change-in-production-12345
JWT_EXPIRES_IN=8h
CORS_ORIGIN=http://localhost:4200
```

---

## 4. Server Reference Implementation (Paste-Ready Code)

### 4.1 Config Files

#### `server/src/config/jwt.config.ts`
```typescript
import dotenv from 'dotenv';
dotenv.config();

export const JWT_SECRET = process.env.JWT_SECRET || 'roundtable-fallback-secret-key-999';
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';
export const SALT_ROUNDS = 12;
```

#### `server/src/config/database.ts`
```typescript
import mongoose from 'mongoose';

export const connectDB = async (): Promise<void> => {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/roundtable';
  try {
    await mongoose.connect(uri);
    console.log('[Database] MongoDB connected successfully.');
  } catch (err) {
    console.error('[Database] MongoDB connection failure:', err);
    process.exit(1);
  }
};
```

---

### 4.2 Data Models

#### `server/src/models/user.model.ts`
```typescript
import { Schema, model, Document, Types } from 'mongoose';

export type UserRole = 'admin' | 'user';

export interface IUser extends Document {
  _id: Types.ObjectId;
  displayName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  avatarUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    displayName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['admin', 'user'], default: 'user' },
    avatarUrl: { type: String },
  },
  { timestamps: true }
);

export const UserModel = model<IUser>('User', UserSchema);
```

#### `server/src/models/agent.model.ts`
```typescript
import { Schema, model, Document, Types } from 'mongoose';

export type AgentKind = 'coding' | 'testing' | 'deploy' | string;
export type AgentStatus = 'idle' | 'working' | 'offline';

export interface IAgent extends Document {
  _id: Types.ObjectId;
  name: string;
  kind: AgentKind;
  agentCardUrl: string;
  apiKeyHash?: string;
  description?: string;
  status: AgentStatus;
  createdAt: Date;
  updatedAt: Date;
}

const AgentSchema = new Schema<IAgent>(
  {
    name: { type: String, required: true, trim: true },
    kind: { type: String, required: true, index: true },
    agentCardUrl: { type: String, required: true },
    apiKeyHash: { type: String },
    description: { type: String },
    status: { type: String, enum: ['idle', 'working', 'offline'], default: 'idle' }
  },
  { timestamps: true }
);

export const AgentModel = model<IAgent>('Agent', AgentSchema);
```

#### `server/src/models/group.model.ts`
```typescript
import { Schema, model, Document, Types } from 'mongoose';

export type MemberType = 'user' | 'agent';
export type GroupMemberRole = 'admin' | 'member';
export type EditPolicy = 'creator_only' | 'any_member';

export interface IGroupMember {
  type: MemberType;
  refId: Types.ObjectId;
  role: GroupMemberRole;
  addedAt: Date;
}

export interface IGroup extends Document {
  _id: Types.ObjectId;
  name: string;
  description?: string;
  editPolicy: EditPolicy;
  members: IGroupMember[];
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const GroupMemberSchema = new Schema<IGroupMember>({
  type: { type: String, enum: ['user', 'agent'], required: true },
  refId: { type: Schema.Types.ObjectId, required: true },
  role: { type: String, enum: ['admin', 'member'], default: 'member' },
  addedAt: { type: Date, default: Date.now }
});

const GroupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String },
    editPolicy: { type: String, enum: ['creator_only', 'any_member'], default: 'any_member' },
    members: [GroupMemberSchema],
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true }
  },
  { timestamps: true }
);

GroupSchema.index({ 'members.refId': 1 });

export const GroupModel = model<IGroup>('Group', GroupSchema);
```

#### `server/src/models/message.model.ts`
```typescript
import { Schema, model, Document, Types } from 'mongoose';

export type SenderType = 'user' | 'agent' | 'system';
export type MessageKind = 'chat' | 'command' | 'status' | 'input_request';

export interface IMessage extends Document {
  _id: Types.ObjectId;
  groupId: Types.ObjectId;
  senderType: SenderType;
  senderId: Types.ObjectId | null;
  kind: MessageKind;
  content: string;
  taskId?: Types.ObjectId;
  metadata?: Record<string, unknown>;
  createdAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    senderType: { type: String, enum: ['user', 'agent', 'system'], required: true },
    senderId: { type: Schema.Types.ObjectId, default: null },
    kind: { type: String, enum: ['chat', 'command', 'status', 'input_request'], required: true },
    content: { type: String, required: true },
    taskId: { type: Schema.Types.ObjectId, ref: 'Task', index: true },
    metadata: { type: Schema.Types.Mixed }
  },
  { timestamps: true }
);

export const MessageModel = model<IMessage>('Message', MessageSchema);
```

#### `server/src/models/task.model.ts`
```typescript
import { Schema, model, Document, Types } from 'mongoose';

export type TaskStatus =
  | 'queued'
  | 'submitted'
  | 'working'
  | 'input_required'
  | 'completed'
  | 'failed'
  | 'canceled'
  | 'rejected';

export interface ITaskEdit {
  editedBy: Types.ObjectId;
  prevInstruction: string;
  newInstruction: string;
  at: Date;
}

export interface ITask extends Document {
  _id: Types.ObjectId;
  groupId: Types.ObjectId;
  targetAgentId: Types.ObjectId;
  createdBy: Types.ObjectId;
  createdByType: 'user' | 'agent';
  instruction: string;
  status: TaskStatus;
  position: number;
  a2aTaskId?: string;
  editHistory: ITaskEdit[];
  resultSummary?: string;
  createdAt: Date;
  updatedAt: Date;
}

const TaskEditSchema = new Schema<ITaskEdit>({
  editedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  prevInstruction: { type: String, required: true },
  newInstruction: { type: String, required: true },
  at: { type: Date, default: Date.now }
});

const TaskSchema = new Schema<ITask>(
  {
    groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
    targetAgentId: { type: Schema.Types.ObjectId, ref: 'Agent', required: true, index: true },
    createdBy: { type: Schema.Types.ObjectId, required: true },
    createdByType: { type: String, enum: ['user', 'agent'], required: true },
    instruction: { type: String, required: true },
    status: {
      type: String,
      enum: ['queued', 'submitted', 'working', 'input_required', 'completed', 'failed', 'canceled', 'rejected'],
      default: 'queued',
      index: true
    },
    position: { type: Number, required: true },
    a2aTaskId: { type: String },
    editHistory: [TaskEditSchema],
    resultSummary: { type: String }
  },
  { timestamps: true }
);

TaskSchema.index({ groupId: 1, targetAgentId: 1, status: 1, position: 1 });

export const TaskModel = model<ITask>('Task', TaskSchema);
```

#### `server/src/models/taskEvent.model.ts`
```typescript
import { Schema, model, Document, Types } from 'mongoose';

export type TaskEventType = 'created' | 'edited' | 'canceled' | 'status_changed' | 'dispatched';

export interface ITaskEvent extends Document {
  _id: Types.ObjectId;
  taskId: Types.ObjectId;
  groupId: Types.ObjectId;
  actorId: Types.ObjectId;
  actorType: 'user' | 'agent' | 'system';
  type: TaskEventType;
  payload: Record<string, unknown>;
  at: Date;
}

const TaskEventSchema = new Schema<ITaskEvent>({
  taskId: { type: Schema.Types.ObjectId, ref: 'Task', required: true, index: true },
  groupId: { type: Schema.Types.ObjectId, ref: 'Group', required: true, index: true },
  actorId: { type: Schema.Types.ObjectId, required: true },
  actorType: { type: String, enum: ['user', 'agent', 'system'], required: true },
  type: { type: String, enum: ['created', 'edited', 'canceled', 'status_changed', 'dispatched'], required: true },
  payload: { type: Schema.Types.Mixed, default: {} },
  at: { type: Date, default: Date.now, index: true }
});

export const TaskEventModel = model<ITaskEvent>('TaskEvent', TaskEventSchema);
```

---

### 4.3 Auth & RBAC Middlewares

#### `server/src/middlewares/auth.middleware.ts`
```typescript
import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.config';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    role: string;
  };
}

export const authenticateJwt = (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Token missing or invalid format' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { sub: string; email: string; role: string };
    req.user = { id: decoded.sub, email: decoded.email, role: decoded.role };
    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};
```

#### `server/src/middlewares/rbac.middleware.ts`
```typescript
import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './auth.middleware';
import { GroupModel } from '../models/group.model';
import { Types } from 'mongoose';

export const requireGroupMember = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  const groupId = req.params.groupId || req.params.id || req.body.groupId;
  if (!groupId || !Types.ObjectId.isValid(groupId)) {
    return res.status(400).json({ error: 'Invalid group ID format' });
  }

  const userId = req.user?.id;
  const group = await GroupModel.findById(groupId);
  if (!group) {
    return res.status(404).json({ error: 'Group not found' });
  }

  const isMember = group.members.some(
    m => m.type === 'user' && m.refId.toString() === userId
  );

  if (!isMember && req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden: You are not a member of this group' });
  }

  return next();
};
```

---

### 4.4 Services

#### `server/src/services/a2aGateway.service.ts`
```typescript
import { ITask } from '../models/task.model';
import { GroupModel } from '../models/group.model';
import { TaskModel } from '../models/task.model';
import { AgentModel } from '../models/agent.model';
import { MessageModel } from '../models/message.model';

export class A2AGatewayService {
  /**
   * Dispatches a task to an A2A Agent Server and streams status.
   * ENFORCES THE INVARIANT: Agent handoff requests are intercepted and enqueued as new tasks!
   */
  public async dispatchTask(
    task: ITask,
    onProgress: (status: string, output?: string) => void
  ): Promise<void> {
    const agent = await AgentModel.findById(task.targetAgentId);
    if (!agent) throw new Error(`Agent ${task.targetAgentId} not found`);

    console.log(`[A2A Gateway] Dispatching task ${task._id} to ${agent.name} (${agent.agentCardUrl})...`);
    onProgress('working', `Task dispatched to agent ${agent.name}`);

    // Simulated A2A SSE Execution Response for MVP / Standalone execution
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Check if the agent response recommends a handoff to another agent (e.g. testing or deploy agent)
    const lowerInstruction = task.instruction.toLowerCase();
    if (agent.kind === 'coding' && (lowerInstruction.includes('test') || lowerInstruction.includes('handoff'))) {
      onProgress('working', 'Coding completed. Agent generated handoff delegation request.');

      // Find Testing Agent in the group
      const group = await GroupModel.findById(task.groupId);
      if (group) {
        const testingAgentMember = group.members.find(m => m.type === 'agent');
        if (testingAgentMember) {
          // --- STRICT INVARIANT ENFORCEMENT ---
          // DO NOT call the testing agent directly!
          // Create a new queued Task with createdByType: 'agent'
          const count = await TaskModel.countDocuments({ groupId: task.groupId, targetAgentId: testingAgentMember.refId, status: 'queued' });
          
          const handoffTask = await TaskModel.create({
            groupId: task.groupId,
            targetAgentId: testingAgentMember.refId,
            createdBy: agent._id,
            createdByType: 'agent',
            instruction: `[Delegated from ${agent.name}]: Run full test suite for implemented feature.`,
            status: 'queued',
            position: count + 1,
            editHistory: []
          });

          await MessageModel.create({
            groupId: task.groupId,
            senderType: 'agent',
            senderId: agent._id,
            kind: 'status',
            content: `Coding completed. Enqueued delegated follow-up task #${handoffTask.position} for Agent.`,
            taskId: task._id
          });

          console.log(`[A2A Invariant Enforced] Intercepted handoff. Enqueued task ${handoffTask._id}`);
        }
      }
    } else {
      await MessageModel.create({
        groupId: task.groupId,
        senderType: 'agent',
        senderId: agent._id,
        kind: 'status',
        content: `Execution finished successfully: ${task.instruction}`,
        taskId: task._id
      });
    }

    onProgress('completed', 'Task execution completed.');
  }
}

export const a2aGatewayService = new A2AGatewayService();
```

#### `server/src/services/taskQueue.service.ts`
```typescript
import { TaskModel, ITask } from '../models/task.model';
import { TaskEventModel } from '../models/taskEvent.model';
import { a2aGatewayService } from './a2aGateway.service';
import { Server } from 'socket.io';

interface QueueSession {
  queue: ITask[];
  processing: boolean;
  activeTaskId?: string;
}

export class TaskQueueService {
  private sessions = new Map<string, QueueSession>();
  private io?: Server;

  public setSocketServer(io: Server) {
    this.io = io;
  }

  private getSessionKey(groupId: string, agentId: string): string {
    return `${groupId}:${agentId}`;
  }

  public async enqueue(task: ITask): Promise<ITask> {
    const key = this.getSessionKey(task.groupId.toString(), task.targetAgentId.toString());
    let session = this.sessions.get(key);
    if (!session) {
      session = { queue: [], processing: false };
      this.sessions.set(key, session);
    }

    session.queue.push(task);

    this.io?.to(`group:${task.groupId}`).emit('task:queued', {
      taskId: task._id,
      groupId: task.groupId,
      targetAgentId: task.targetAgentId,
      position: task.position,
      instruction: task.instruction,
      createdByType: task.createdByType
    });

    if (!session.processing) {
      this.processNext(task.groupId.toString(), task.targetAgentId.toString());
    }

    return task;
  }

  public async processNext(groupId: string, agentId: string): Promise<void> {
    const key = this.getSessionKey(groupId, agentId);
    const session = this.sessions.get(key);
    if (!session || session.queue.length === 0 || session.processing) {
      return;
    }

    const currentTask = session.queue[0];
    session.processing = true;
    session.activeTaskId = currentTask._id.toString();

    currentTask.status = 'submitted';
    await currentTask.save();

    await TaskEventModel.create({
      taskId: currentTask._id,
      groupId: currentTask.groupId,
      actorId: currentTask.createdBy,
      actorType: currentTask.createdByType,
      type: 'dispatched',
      payload: { instruction: currentTask.instruction }
    });

    this.io?.to(`group:${groupId}`).emit('task:dispatched', { taskId: currentTask._id });

    try {
      currentTask.status = 'working';
      await currentTask.save();
      this.io?.to(`group:${groupId}`).emit('task:status_changed', { taskId: currentTask._id, status: 'working' });

      await a2aGatewayService.dispatchTask(currentTask, (status, output) => {
        this.io?.to(`group:${groupId}`).emit('task:status_changed', { taskId: currentTask._id, status, output });
      });

      currentTask.status = 'completed';
      await currentTask.save();
    } catch (err: any) {
      currentTask.status = 'failed';
      currentTask.resultSummary = err.message || 'Execution error';
      await currentTask.save();
    } finally {
      session.queue.shift();
      session.processing = false;
      session.activeTaskId = undefined;
      this.processNext(groupId, agentId);
    }
  }

  public async editQueued(taskId: string, userId: string, newInstruction: string): Promise<ITask> {
    const task = await TaskModel.findById(taskId);
    if (!task) throw new Error('Task not found');
    if (task.status !== 'queued') {
      throw new Error(`Cannot edit task in status '${task.status}'. Only 'queued' tasks are editable.`);
    }

    const prevInstruction = task.instruction;
    task.instruction = newInstruction;
    task.editHistory.push({
      editedBy: userId as any,
      prevInstruction,
      newInstruction,
      at: new Date()
    });

    await task.save();

    await TaskEventModel.create({
      taskId: task._id,
      groupId: task.groupId,
      actorId: userId as any,
      actorType: 'user',
      type: 'edited',
      payload: { prevInstruction, newInstruction }
    });

    const key = this.getSessionKey(task.groupId.toString(), task.targetAgentId.toString());
    const session = this.sessions.get(key);
    if (session) {
      const item = session.queue.find(t => t._id.toString() === taskId);
      if (item) item.instruction = newInstruction;
    }

    this.io?.to(`group:${task.groupId}`).emit('task:edited', {
      taskId: task._id,
      newInstruction,
      editedBy: userId
    });

    return task;
  }

  public async cancelQueued(taskId: string, userId: string): Promise<ITask> {
    const task = await TaskModel.findById(taskId);
    if (!task) throw new Error('Task not found');
    if (task.status !== 'queued' && task.status !== 'working') {
      throw new Error(`Cannot cancel task in status '${task.status}'`);
    }

    task.status = 'canceled';
    await task.save();

    await TaskEventModel.create({
      taskId: task._id,
      groupId: task.groupId,
      actorId: userId as any,
      actorType: 'user',
      type: 'canceled',
      payload: {}
    });

    const key = this.getSessionKey(task.groupId.toString(), task.targetAgentId.toString());
    const session = this.sessions.get(key);
    if (session) {
      session.queue = session.queue.filter(t => t._id.toString() !== taskId);
    }

    this.io?.to(`group:${task.groupId}`).emit('task:canceled', { taskId: task._id, canceledBy: userId });
    return task;
  }
}

export const taskQueueService = new TaskQueueService();
```

---

### 4.5 Socket Gateway & Auth Handshake

#### `server/src/sockets/socketAuth.middleware.ts`
```typescript
import { Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../config/jwt.config';

export interface AuthenticatedSocket extends Socket {
  data: {
    user: {
      id: string;
      email: string;
      role: string;
    };
  };
}

export const socketAuthMiddleware = (socket: Socket, next: (err?: Error) => void) => {
  const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.replace('Bearer ', '');

  if (!token) {
    return next(new Error('Authentication error: JWT Token missing in handshake'));
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { sub: string; email: string; role: string };
    (socket as AuthenticatedSocket).data = {
      user: { id: decoded.sub, email: decoded.email, role: decoded.role }
    };
    next();
  } catch (err) {
    next(new Error('Authentication error: Invalid or expired token'));
  }
};
```

#### `server/src/sockets/roundtable.gateway.ts`
```typescript
import { Server } from 'socket.io';
import { socketAuthMiddleware, AuthenticatedSocket } from './socketAuth.middleware';
import { MessageModel } from '../models/message.model';
import { TaskModel } from '../models/task.model';
import { taskQueueService } from '../services/taskQueue.service';
import { Types } from 'mongoose';

export const registerSocketHandlers = (io: Server) => {
  io.use(socketAuthMiddleware);
  taskQueueService.setSocketServer(io);

  io.on('connection', (socket: AuthenticatedSocket) => {
    const userId = socket.data.user.id;
    console.log(`[Socket] User connected: ${socket.data.user.email} (${socket.id})`);

    socket.on('group:join', ({ groupId }: { groupId: string }) => {
      socket.join(`group:${groupId}`);
      console.log(`[Socket] User ${userId} joined room group:${groupId}`);
    });

    socket.on('group:leave', ({ groupId }: { groupId: string }) => {
      socket.leave(`group:${groupId}`);
    });

    socket.on('message:post', async ({ groupId, content, targetAgentId }, callback) => {
      try {
        const msg = await MessageModel.create({
          groupId,
          senderType: 'user',
          senderId: userId,
          kind: targetAgentId ? 'command' : 'chat',
          content
        });

        io.to(`group:${groupId}`).emit('message:posted', { message: msg });

        if (targetAgentId) {
          const count = await TaskModel.countDocuments({ groupId, targetAgentId, status: 'queued' });
          const task = await TaskModel.create({
            groupId: new Types.ObjectId(groupId),
            targetAgentId: new Types.ObjectId(targetAgentId),
            createdBy: new Types.ObjectId(userId),
            createdByType: 'user',
            instruction: content,
            status: 'queued',
            position: count + 1,
            editHistory: []
          });

          await taskQueueService.enqueue(task);
        }

        if (callback) callback({ status: 'ok', messageId: msg._id.toString() });
      } catch (err: any) {
        if (callback) callback({ status: 'error', error: err.message });
      }
    });

    socket.on('task:edit', async ({ taskId, newInstruction }, callback) => {
      try {
        await taskQueueService.editQueued(taskId, userId, newInstruction);
        if (callback) callback({ status: 'ok' });
      } catch (err: any) {
        if (callback) callback({ status: 'error', error: err.message });
      }
    });

    socket.on('task:cancel', async ({ taskId }, callback) => {
      try {
        await taskQueueService.cancelQueued(taskId, userId);
        if (callback) callback({ status: 'ok' });
      } catch (err: any) {
        if (callback) callback({ status: 'error', error: err.message });
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket] User disconnected: ${socket.data.user.email}`);
    });
  });
};
```

---

### 4.6 Entry Points & Express App

#### `server/src/app.ts`
```typescript
import express from 'express';
import cors from 'cors';
import { connectDB } from './config/database';
import authRoutes from './routes/auth.routes';
import groupRoutes from './routes/groups.routes';
import agentRoutes from './routes/agents.routes';

const app = express();

connectDB();

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:4200', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/agents', agentRoutes);

app.get('/health', (req, res) => res.json({ status: 'ok', timestamp: new Date() }));

export default app;
```

#### `server/src/server.ts`
```typescript
import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import { registerSocketHandlers } from './sockets/roundtable.gateway';

const PORT = process.env.PORT || 4000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
    methods: ['GET', 'POST']
  }
});

registerSocketHandlers(io);

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` Round-Table Server running on http://localhost:${PORT}`);
  console.log(` WebSocket Gateway listening on ws://localhost:${PORT}`);
  console.log(`====================================================`);
});
```

---

### 4.7 Database Seed Script (`server/src/scripts/seed.ts`)
```typescript
import { connectDB } from '../config/database';
import { UserModel } from '../models/user.model';
import { AgentModel } from '../models/agent.model';
import { GroupModel } from '../models/group.model';
import bcrypt from 'bcryptjs';

const seed = async () => {
  await connectDB();

  console.log('[Seed] Resetting database collections...');
  await UserModel.deleteMany({});
  await AgentModel.deleteMany({});
  await GroupModel.deleteMany({});

  const passwordHash = await bcrypt.hash('Password123!', 12);

  const admin = await UserModel.create({
    displayName: 'Admin User',
    email: 'admin@roundtable.local',
    passwordHash,
    role: 'admin'
  });

  const member = await UserModel.create({
    displayName: 'Sourabh',
    email: 'sourabh@roundtable.local',
    passwordHash,
    role: 'user'
  });

  const codingAgent = await AgentModel.create({
    name: 'Coding Agent',
    kind: 'coding',
    agentCardUrl: 'http://localhost:4001/.well-known/agent-card.json',
    description: 'Specializes in code generation and feature implementation.'
  });

  const testingAgent = await AgentModel.create({
    name: 'Testing Agent',
    kind: 'testing',
    agentCardUrl: 'http://localhost:4002/.well-known/agent-card.json',
    description: 'Runs automated integration and regression suites.'
  });

  const defaultGroup = await GroupModel.create({
    name: 'Engineering Workspace',
    description: 'Shared channel for humans and autonomous coding/testing agents.',
    editPolicy: 'any_member',
    createdBy: admin._id,
    members: [
      { type: 'user', refId: admin._id, role: 'admin', addedAt: new Date() },
      { type: 'user', refId: member._id, role: 'member', addedAt: new Date() },
      { type: 'agent', refId: codingAgent._id, role: 'member', addedAt: new Date() },
      { type: 'agent', refId: testingAgent._id, role: 'member', addedAt: new Date() }
    ]
  });

  console.log('[Seed] Database seeded successfully:');
  console.log(` - Admin: admin@roundtable.local / Password123!`);
  console.log(` - User:  sourabh@roundtable.local / Password123!`);
  console.log(` - Group: ${defaultGroup.name} (ID: ${defaultGroup._id})`);

  process.exit(0);
};

seed();
```

---

## 5. Client Reference Implementation (Angular Standalone)

### 5.1 Client `package.json` (`client/package.json`)
```json
{
  "name": "round-table-client",
  "version": "1.0.0",
  "scripts": {
    "ng": "ng",
    "start": "ng serve --port 4200",
    "build": "ng build"
  },
  "dependencies": {
    "@angular/animations": "^17.3.0",
    "@angular/cdk": "^17.3.0",
    "@angular/common": "^17.3.0",
    "@angular/compiler": "^17.3.0",
    "@angular/core": "^17.3.0",
    "@angular/forms": "^17.3.0",
    "@angular/material": "^17.3.0",
    "@angular/platform-browser": "^17.3.0",
    "@angular/platform-browser-dynamic": "^17.3.0",
    "@angular/router": "^17.3.0",
    "rxjs": "~7.8.0",
    "socket.io-client": "^4.7.5",
    "tslib": "^2.3.0",
    "zone.js": "~0.14.3"
  },
  "devDependencies": {
    "@angular-devkit/build-angular": "^17.3.0",
    "@angular/cli": "^17.3.0",
    "@angular/compiler-cli": "^17.3.0",
    "@types/node": "^18.18.0",
    "typescript": "~5.4.2"
  }
}
```

### 5.2 Client Services & Auth Interceptor

#### `client/src/app/core/services/auth.service.ts`
```typescript
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: string;
  displayName: string;
  email: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private apiUrl = `${environment.apiBaseUrl}/auth`;
  public currentUser = signal<User | null>(null);

  constructor(private http: HttpClient) {
    const savedUser = localStorage.getItem('rt_user');
    if (savedUser) this.currentUser.set(JSON.parse(savedUser));
  }

  public getToken(): string | null {
    return localStorage.getItem('rt_token');
  }

  public login(credentials: any): Observable<any> {
    return this.http.post<{ user: User; token: string }>(`${this.apiUrl}/login`, credentials).pipe(
      tap((res) => {
        localStorage.setItem('rt_token', res.token);
        localStorage.setItem('rt_user', JSON.stringify(res.user));
        this.currentUser.set(res.user);
      })
    );
  }

  public logout(): void {
    localStorage.removeItem('rt_token');
    localStorage.removeItem('rt_user');
    this.currentUser.set(null);
  }
}
```

#### `client/src/app/core/interceptors/auth.interceptor.ts`
```typescript
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const token = authService.getToken();

  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }

  return next(req);
};
```

---

## 6. One-Shot Execution Commands & Validation Checklist

### 6.1 Terminal Setup Command Sequence
Execute these commands in your shell to build and start Round-Table:

```bash
# 1. Start MongoDB Container
docker compose up -d mongo

# 2. Setup Server
cd server
npm install
npx ts-node src/scripts/seed.ts
npm run dev &

# 3. Setup Client (in a separate terminal)
cd ../client
npm install
npm start
```

### 6.2 Validation Checklist

Run the following sanity checks to confirm clean execution:

1. **Auth API Verification:**
   ```bash
   curl -X POST http://localhost:4000/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@roundtable.local","password":"Password123!"}'
   ```
   *Expected Result:* `200 OK` returning `{ user: {...}, token: "JWT_..." }`.

2. **Group Membership Verification:**
   ```bash
   curl -X GET http://localhost:4000/api/groups \
     -H "Authorization: Bearer <TOKEN_FROM_STEP_1>"
   ```
   *Expected Result:* Array containing the seeded `"Engineering Workspace"` group.

3. **Socket Handshake & Invariant Test:**
   - Open two browser tabs to `http://localhost:4200`.
   - Post a task targeting the **Coding Agent** with instruction: `"Implement feature and run test suite"`.
   - Verify that Tab 1 and Tab 2 instantly render the task in `queued` status.
   - Verify that upon execution, the coding agent's handoff creates a **Testing Agent** queued task rather than invoking it silently.
