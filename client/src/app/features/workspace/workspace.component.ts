import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ApiService } from '../../core/services/api.service';
import { SocketService } from '../../core/services/socket.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-workspace',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="display: flex; flex-direction: column; height: 100vh;">
      <!-- Header -->
      <header class="glass-panel" style="border-radius: 0; border-left: 0; border-right: 0; border-top: 0; padding: 1rem 2rem; display: flex; justify-content: space-between; align-items: center;">
        <div style="display: flex; align-items: center; gap: 1rem;">
          <h1 style="font-size: 1.25rem; font-weight: 700; color: #6366f1;">Round-Table</h1>
          <span style="color: #475569;">|</span>
          <span style="font-weight: 600; color: #f8fafc;">{{ currentGroup()?.name || 'Loading Workspace...' }}</span>
        </div>
        <div style="display: flex; align-items: center; gap: 1rem;">
          <span style="color: #cbd5e1; font-size: 0.875rem;">User: {{ authService.currentUser()?.displayName }}</span>
          <button (click)="logout()" style="background: transparent; border: 1px solid var(--border-color); color: #94a3b8; padding: 0.4rem 0.8rem; border-radius: 6px; cursor: pointer; font-size: 0.875rem;">Logout</button>
        </div>
      </header>

      <!-- Main Layout: 3 Columns -->
      <div style="display: flex; flex: 1; overflow: hidden; padding: 1rem; gap: 1rem;">
        
        <!-- Left Column: Agent Roster -->
        <aside class="glass-panel" style="width: 250px; display: flex; flex-direction: column; padding: 1rem;">
          <h3 style="font-size: 1rem; font-weight: 600; margin-bottom: 1rem; color: #cbd5e1;">Group Members & Agents</h3>
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            @for (agent of agents(); track agent._id) {
              <div style="display: flex; align-items: center; justify-content: space-between; padding: 0.75rem; background: rgba(15, 23, 42, 0.4); border-radius: 8px; border: 1px solid var(--border-color);">
                <div>
                  <div style="font-weight: 600; font-size: 0.875rem;">Agent: {{ agent.name }}</div>
                  <div style="font-size: 0.75rem; color: #94a3b8;">{{ agent.kind }}</div>
                </div>
                <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%;" [style.background]="agent.status === 'working' ? '#f59e0b' : '#10b981'"></span>
              </div>
            }
          </div>
        </aside>

        <!-- Center Column: Group Timeline Stream -->
        <main class="glass-panel" style="flex: 1; display: flex; flex-direction: column; overflow: hidden;">
          <div style="padding: 1rem; border-bottom: 1px solid var(--border-color); font-weight: 600;">Timeline</div>
          
          <div style="flex: 1; overflow-y: auto; padding: 1rem; display: flex; flex-direction: column; gap: 1rem;">
            @for (msg of messages(); track msg._id) {
              <div style="padding: 0.75rem 1rem; border-radius: 8px; max-width: 80%;"
                [style.background]="msg.senderType === 'user' ? 'rgba(99, 102, 241, 0.2)' : 'rgba(16, 185, 129, 0.2)'"
                [style.align-self]="msg.senderType === 'user' ? 'flex-end' : 'flex-start'">
                <div style="font-size: 0.75rem; color: #94a3b8; margin-bottom: 0.25rem;">
                  {{ msg.senderType === 'user' ? 'Human' : 'Agent' }} • {{ msg.createdAt | date:'shortTime' }}
                </div>
                <div style="font-size: 0.9rem;">{{ msg.content }}</div>
              </div>
            }
          </div>

          <!-- Message Composer -->
          <div style="padding: 1rem; border-top: 1px solid var(--border-color); display: flex; gap: 0.5rem; align-items: center;">
            <select class="form-input" style="width: 160px;" [(ngModel)]="selectedAgentId">
              <option value="">Public Chat</option>
              @for (agent of agents(); track agent._id) {
                <option [value]="agent._id">&#64;{{ agent.name }}</option>
              }
            </select>
            <input type="text" class="form-input" placeholder="Type a message or instruction..." [(ngModel)]="messageInput" (keyup.enter)="sendMessage()" />
            <button class="btn-primary" (click)="sendMessage()">Send</button>
          </div>
        </main>

        <!-- Right Column: Live Task Queue Panel -->
        <aside class="glass-panel" style="width: 320px; display: flex; flex-direction: column; padding: 1rem; overflow: hidden;">
          <h3 style="font-size: 1rem; font-weight: 600; margin-bottom: 1rem; color: #cbd5e1;">Live Queue & Tasks</h3>
          
          <div style="flex: 1; overflow-y: auto; display: flex; flex-direction: column; gap: 0.75rem;">
            @for (task of queuedTasks(); track task._id || task.taskId) {
              <div style="padding: 0.85rem; background: rgba(15, 23, 42, 0.6); border-radius: 8px; border: 1px solid var(--border-color);">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
                  <span style="font-size: 0.75rem; padding: 0.2rem 0.5rem; border-radius: 4px; font-weight: 600; color: white;"
                    [style.background]="task.status === 'working' ? '#f59e0b' : '#6366f1'">
                    {{ task.status || 'queued' }}
                  </span>
                  <span style="font-size: 0.75rem; color: #94a3b8;">Pos #{{ task.position }}</span>
                </div>
                
                <div style="font-size: 0.875rem; color: #f8fafc; margin-bottom: 0.5rem;">{{ task.instruction }}</div>
                
                @if (task.status === 'queued') {
                  <div style="display: flex; gap: 0.5rem; justify-content: flex-end; margin-top: 0.5rem;">
                    <button (click)="cancelTask(task.taskId || task._id)" style="background: rgba(239, 68, 68, 0.2); border: 1px solid #ef4444; color: #fca5a5; padding: 0.25rem 0.5rem; border-radius: 4px; font-size: 0.75rem; cursor: pointer;">Cancel</button>
                  </div>
                }
              </div>
            }
            @if (queuedTasks().length === 0) {
              <div style="color: #64748b; font-size: 0.875rem; text-align: center; margin-top: 2rem;">No active queued tasks</div>
            }
          </div>
        </aside>

      </div>
    </div>
  `
})
export class WorkspaceComponent implements OnInit, OnDestroy {
  currentGroup = signal<any>(null);
  agents = signal<any[]>([]);
  messages = signal<any[]>([]);
  queuedTasks = signal<any[]>([]);

  messageInput = '';
  selectedAgentId = '';

  private subs: Subscription[] = [];

  constructor(
    public authService: AuthService,
    private apiService: ApiService,
    private socketService: SocketService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.socketService.connect();

    this.apiService.get<any[]>('/groups').subscribe((groups) => {
      if (groups && groups.length > 0) {
        const group = groups[0];
        this.currentGroup.set(group);
        this.socketService.joinGroup(group._id);
        this.loadTimeline(group._id);
      }
    });

    this.apiService.get<any[]>('/agents').subscribe((agents) => {
      this.agents.set(agents);
    });

    this.subs.push(
      this.socketService.messagePosted$.subscribe((data: any) => {
        this.messages.update((msgs) => [...msgs, data.message]);
      }),
      this.socketService.taskQueued$.subscribe((task: any) => {
        this.queuedTasks.update((tasks) => [...tasks, task]);
      }),
      this.socketService.taskStatusChanged$.subscribe((data: any) => {
        this.queuedTasks.update((tasks) =>
          tasks.map((t) => ((t.taskId || t._id) === data.taskId ? { ...t, status: data.status } : t))
        );
      }),
      this.socketService.taskCanceled$.subscribe((data: any) => {
        this.queuedTasks.update((tasks) => tasks.filter((t) => (t.taskId || t._id) !== data.taskId));
      })
    );
  }

  loadTimeline(groupId: string): void {
    this.apiService.get<any[]>(`/groups/${groupId}/timeline`).subscribe((msgs) => {
      this.messages.set(msgs);
    });
  }

  sendMessage(): void {
    if (!this.messageInput.trim() || !this.currentGroup()) return;

    this.socketService.postMessage(
      this.currentGroup()._id,
      this.messageInput,
      this.selectedAgentId || undefined
    ).then(() => {
      this.messageInput = '';
    });
  }

  cancelTask(taskId: string): void {
    this.socketService.cancelTask(taskId);
  }

  logout(): void {
    this.socketService.disconnect();
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  ngOnDestroy(): void {
    this.subs.forEach((s) => s.unsubscribe());
    this.socketService.disconnect();
  }
}
