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
