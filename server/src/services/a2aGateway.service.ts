import { ITask } from '../models/task.model';
import { GroupModel } from '../models/group.model';
import { TaskModel } from '../models/task.model';
import { AgentModel } from '../models/agent.model';
import { MessageModel } from '../models/message.model';
import { DefaultAgentCardResolver } from '@a2a-js/sdk/client';

export class A2AGatewayService {
  private cardResolver = new DefaultAgentCardResolver();

  /**
   * Dispatches a task to an A2A Agent Server using standard A2A protocol and AgentCard.
   * ENFORCES THE PRIMARY SYSTEM INVARIANT (§1 & §9):
   * Agent handoff requests are intercepted and enqueued as new tasks into the group queue!
   */
  public async dispatchTask(
    task: ITask,
    onProgress: (status: string, output?: string) => void
  ): Promise<void> {
    const agent = await AgentModel.findById(task.targetAgentId);
    if (!agent) throw new Error(`Agent ${task.targetAgentId} not found`);

    console.log(`[A2A Gateway] Fetching AgentCard for ${agent.name} from ${agent.agentCardUrl}...`);
    onProgress('working', `Fetching AgentCard from ${agent.agentCardUrl}`);

    let agentCard: any;
    let endpointUrl = agent.agentCardUrl.replace('/.well-known/agent-card.json', '/a2a');

    try {
      // 1. Fetch AgentCard via HTTP / A2A SDK Resolver
      agentCard = await this.cardResolver.resolve(agent.agentCardUrl.replace('/.well-known/agent-card.json', ''));
      if (agentCard?.supportedInterfaces?.[0]?.url) {
        endpointUrl = agentCard.supportedInterfaces[0].url;
      }
    } catch (err: any) {
      console.warn(`[A2A Gateway] Direct card resolution fallback: ${err.message}`);
    }

    // 2. Dispatch A2A JSON-RPC request to Agent endpoint
    onProgress('working', `Dispatching A2A task request to ${endpointUrl}`);
    
    const requestBody = {
      jsonrpc: '2.0',
      id: task._id.toString(),
      method: 'message/send',
      params: {
        message: {
          role: 'user',
          parts: [{ text: task.instruction }]
        }
      }
    };

    const headers: Record<string, string> = {
      'Content-Type': 'application/json'
    };
    if (agent.apiKeyHash) {
      headers['Authorization'] = `Bearer ${agent.apiKeyHash}`;
    }

    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`A2A Agent responded with HTTP status ${response.status}`);
    }

    const responseData = await response.json();
    const resultText = responseData?.result?.message?.parts?.[0]?.text || 'Task processed';

    // 3. Post agent response message to group timeline
    await MessageModel.create({
      groupId: task.groupId,
      senderType: 'agent',
      senderId: agent._id,
      kind: 'status',
      content: resultText,
      taskId: task._id
    });

    // 4. --- PRIMARY INVARIANT ENFORCEMENT ---
    // Check if the agent's output contains a handoff/delegation tag or recommendation
    const hasHandoff = resultText.includes('[HANDOFF:') || 
                       (agent.kind === 'coding' && (task.instruction.toLowerCase().includes('test') || task.instruction.toLowerCase().includes('handoff')));

    if (hasHandoff) {
      onProgress('working', 'Coding completed. Intercepting agent handoff request...');

      const group = await GroupModel.findById(task.groupId);
      if (group) {
        // Locate testing agent in group
        const targetMember = group.members.find(m => m.type === 'agent' && m.refId.toString() !== agent._id.toString());
        if (targetMember) {
          const count = await TaskModel.countDocuments({
            groupId: task.groupId,
            targetAgentId: targetMember.refId,
            status: 'queued'
          });

          // ENFORCE INVARIANT: Create a new Task sitting in 'queued' state for human visibility/steering
          const handoffTask = await TaskModel.create({
            groupId: task.groupId,
            targetAgentId: targetMember.refId,
            createdBy: agent._id,
            createdByType: 'agent',
            instruction: `[Delegated from ${agent.name}]: Run full test suite for feature "${task.instruction}"`,
            status: 'queued',
            position: count + 1,
            editHistory: []
          });

          await MessageModel.create({
            groupId: task.groupId,
            senderType: 'system',
            senderId: null,
            kind: 'status',
            content: `🛡️ [INVARIANT ENFORCED] Intercepted direct call from ${agent.name}. Created queued task #${handoffTask.position} for Agent review.`,
            taskId: handoffTask._id
          });

          console.log(`[A2A Gateway] Invariant enforced. Queued delegated task ${handoffTask._id}`);
        }
      }
    }

    onProgress('completed', 'A2A Task execution completed.');
  }
}

export const a2aGatewayService = new A2AGatewayService();
