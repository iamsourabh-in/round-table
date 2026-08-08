import { Injectable } from '@angular/core';
import { io, Socket } from 'socket.io-client';
import { Observable, Subject } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class SocketService {
  private socket?: Socket;
  public messagePosted$ = new Subject<any>();
  public taskQueued$ = new Subject<any>();
  public taskDispatched$ = new Subject<any>();
  public taskStatusChanged$ = new Subject<any>();
  public taskEdited$ = new Subject<any>();
  public taskCanceled$ = new Subject<any>();

  constructor(private authService: AuthService) {}

  public connect(): void {
    const token = this.authService.getToken();
    if (!token) return;

    if (this.socket) {
      this.socket.disconnect();
    }

    this.socket = io(environment.socketUrl, {
      auth: { token }
    });

    this.socket.on('connect', () => {
      console.log('[Socket] Connected to Round-Table server');
    });

    this.socket.on('message:posted', (data) => this.messagePosted$.next(data));
    this.socket.on('task:queued', (data) => this.taskQueued$.next(data));
    this.socket.on('task:dispatched', (data) => this.taskDispatched$.next(data));
    this.socket.on('task:status_changed', (data) => this.taskStatusChanged$.next(data));
    this.socket.on('task:edited', (data) => this.taskEdited$.next(data));
    this.socket.on('task:canceled', (data) => this.taskCanceled$.next(data));
  }

  public joinGroup(groupId: string): void {
    this.socket?.emit('group:join', { groupId });
  }

  public postMessage(groupId: string, content: string, targetAgentId?: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.socket?.emit('message:post', { groupId, content, targetAgentId }, (res: any) => {
        if (res?.status === 'ok') resolve(res);
        else reject(res?.error || 'Failed to post message');
      });
    });
  }

  public editTask(taskId: string, newInstruction: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.socket?.emit('task:edit', { taskId, newInstruction }, (res: any) => {
        if (res?.status === 'ok') resolve(res);
        else reject(res?.error || 'Failed to edit task');
      });
    });
  }

  public cancelTask(taskId: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.socket?.emit('task:cancel', { taskId }, (res: any) => {
        if (res?.status === 'ok') resolve(res);
        else reject(res?.error || 'Failed to cancel task');
      });
    });
  }

  public disconnect(): void {
    this.socket?.disconnect();
  }
}
