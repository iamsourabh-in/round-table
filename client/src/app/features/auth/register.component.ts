import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div style="display: flex; justify-content: center; align-items: center; min-height: 100vh; padding: 1rem;">
      <div class="glass-panel" style="width: 100%; max-width: 400px; padding: 2rem;">
        <h2 style="font-size: 1.75rem; font-weight: 700; margin-bottom: 0.5rem; color: #f8fafc; text-align: center;">Create Account</h2>
        <p style="color: #94a3b8; font-size: 0.875rem; margin-bottom: 1.5rem; text-align: center;">Join Round-Table collaborative workspace</p>

        @if (errorMessage()) {
          <div style="background: rgba(239, 68, 68, 0.2); border: 1px solid #ef4444; color: #fca5a5; padding: 0.75rem; border-radius: 8px; font-size: 0.875rem; margin-bottom: 1rem;">
            {{ errorMessage() }}
          </div>
        }

        <form (ngSubmit)="onSubmit()">
          <div style="margin-bottom: 1rem;">
            <label style="display: block; font-size: 0.875rem; margin-bottom: 0.5rem; color: #cbd5e1;">Display Name</label>
            <input type="text" class="form-input" [(ngModel)]="displayName" name="displayName" required placeholder="Sourabh" />
          </div>

          <div style="margin-bottom: 1rem;">
            <label style="display: block; font-size: 0.875rem; margin-bottom: 0.5rem; color: #cbd5e1;">Email</label>
            <input type="email" class="form-input" [(ngModel)]="email" name="email" required placeholder="sourabh@example.com" />
          </div>

          <div style="margin-bottom: 1.5rem;">
            <label style="display: block; font-size: 0.875rem; margin-bottom: 0.5rem; color: #cbd5e1;">Password</label>
            <input type="password" class="form-input" [(ngModel)]="password" name="password" required placeholder="••••••••" />
          </div>

          <button type="submit" class="btn-primary" style="width: 100%;">Create Account</button>
        </form>

        <p style="margin-top: 1.5rem; font-size: 0.875rem; color: #94a3b8; text-align: center;">
          Already have an account? <a routerLink="/login" style="color: #6366f1; text-decoration: none; font-weight: 600;">Sign In</a>
        </p>
      </div>
    </div>
  `
})
export class RegisterComponent {
  displayName = '';
  email = '';
  password = '';
  errorMessage = signal<string | null>(null);

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.errorMessage.set(null);
    this.authService.register({ displayName: this.displayName, email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigate(['/workspace']),
      error: (err) => this.errorMessage.set(err.error?.error || 'Registration failed')
    });
  }
}
