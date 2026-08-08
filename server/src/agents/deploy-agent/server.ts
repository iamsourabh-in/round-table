import express from 'express';
import cors from 'cors';

const PORT = 4003;
const app = express();

app.use(cors());
app.use(express.json());

const agentCard = {
  name: 'Deploy Agent',
  description: 'Deploys applications to production, manages rollouts and infrastructure.',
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

app.post('/a2a', (req, res) => {
  const { id, method, params } = req.body;

  if (method === 'message/send') {
    const text = params?.message?.parts?.[0]?.text || '';
    return res.json({
      jsonrpc: '2.0',
      id,
      result: {
        message: {
          role: 'agent',
          parts: [{ text: `Deployment rollout completed successfully for instruction: "${text}".` }]
        },
        status: 'completed'
      }
    });
  }

  return res.status(400).json({
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: 'Method not found' }
  });
});

app.listen(PORT, () => {
  console.log(`[Deploy Agent] A2A Server running on http://localhost:${PORT}`);
  console.log(`[Deploy Agent] Agent card at http://localhost:${PORT}/.well-known/agent-card.json`);
});
