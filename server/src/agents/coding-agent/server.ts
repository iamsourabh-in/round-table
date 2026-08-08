import express from 'express';
import cors from 'cors';
import { jsonRpcHandler, UserBuilder } from '@a2a-js/sdk/server/express';
import { DefaultAgentCardResolver } from '@a2a-js/sdk/client';

const PORT = 4001;
const app = express();

app.use(cors());
app.use(express.json());

const agentCard = {
  name: 'Coding Agent',
  description: 'Specializes in software development, refactoring, and code generation.',
  version: '1.0.0',
  capabilities: {
    streaming: true
  },
  supportedInterfaces: [
    {
      protocol: 'JSONRPC',
      protocolVersion: '1.0',
      url: `http://localhost:${PORT}/a2a`
    }
  ]
};

app.get('/.well-known/agent-card.json', (req, res) => {
  res.json(agentCard);
});

// A2A JSON-RPC Request Handler
app.post('/a2a', (req, res) => {
  const { id, method, params } = req.body;
  
  if (method === 'message/send') {
    const text = params?.message?.parts?.[0]?.text || '';
    const needsTestHandoff = text.toLowerCase().includes('test') || text.toLowerCase().includes('handoff');

    const result = {
      message: {
        role: 'agent',
        parts: [
          {
            text: needsTestHandoff
              ? `Code implemented successfully for: "${text}". [HANDOFF: testing-agent]`
              : `Code implemented successfully for: "${text}".`
          }
        ]
      },
      status: 'completed'
    };

    return res.json({
      jsonrpc: '2.0',
      id,
      result
    });
  }

  return res.status(400).json({
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: 'Method not found' }
  });
});

app.listen(PORT, () => {
  console.log(`[Coding Agent] A2A Server running on http://localhost:${PORT}`);
  console.log(`[Coding Agent] Agent card at http://localhost:${PORT}/.well-known/agent-card.json`);
});
