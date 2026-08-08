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
    if (savedUser) {
      try {
        this.currentUser.set(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('rt_user');
      }
    }
  }

  public getToken(): string | null {
    return localStorage.getItem('rt_token');
  }

  public register(data: any): Observable<any> {
    return this.http.post<{ user: User; token: string }>(`${this.apiUrl}/register`, data).pipe(
      tap((res) => {
        localStorage.setItem('rt_token', res.token);
        localStorage.setItem('rt_user', JSON.stringify(res.user));
        this.currentUser.set(res.user);
      })
    );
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
