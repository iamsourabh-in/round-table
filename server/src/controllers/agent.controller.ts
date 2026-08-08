import { Request, Response } from 'express';
import { AgentModel } from '../models/agent.model';
import crypto from 'crypto';

export const createAgent = async (req: Request, res: Response) => {
  try {
    const { name, kind, agentCardUrl, description } = req.body;
    if (!name || !kind || !agentCardUrl) {
      return res.status(400).json({ error: 'name, kind, and agentCardUrl are required' });
    }

    const apiKey = `rt_agent_${crypto.randomBytes(16).toString('hex')}`;
    const apiKeyHash = crypto.createHash('sha256').update(apiKey).digest('hex');

    const agent = await AgentModel.create({
      name,
      kind,
      agentCardUrl,
      apiKeyHash,
      description,
      status: 'idle'
    });

    return res.status(201).json({ agent, apiKey });
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};

export const getAgents = async (req: Request, res: Response) => {
  try {
    const agents = await AgentModel.find({}).select('-apiKeyHash');
    return res.json(agents);
  } catch (err: any) {
    return res.status(500).json({ error: err.message });
  }
};
