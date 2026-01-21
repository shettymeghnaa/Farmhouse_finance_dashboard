import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

export type UserRole = 'admin' | 'viewer';

interface User {
  id: number;
  email: string;
  password: string;
  role: UserRole;
  name: string;
}

const SESSION_DURATION_MS = 15 * 60 * 1000; // 15 minutes

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private loggedIn = false;
  private role: UserRole | null = null;

  private apiUrl = 'http://localhost:3000/users';

  constructor(private http: HttpClient) {
    this.restoreSession();
  }

  login(email: string, password: string): Observable<boolean> {
    return this.http.get<User[]>(this.apiUrl).pipe(
      map(users => {
        const user = users.find(
          u => u.email === email && u.password === password
        );

        if (user) {
          this.startSession(user.role);
          return true;
        }

        return false;
      })
    );
  }

  private startSession(role: UserRole): void {
    const expiry = Date.now() + SESSION_DURATION_MS;

    this.loggedIn = true;
    this.role = role;

    localStorage.setItem('loggedIn', 'true');
    localStorage.setItem('role', role);
    localStorage.setItem('expiry', expiry.toString());
  }

  private restoreSession(): void {
    const loggedIn = localStorage.getItem('loggedIn') === 'true';
    const role = localStorage.getItem('role') as UserRole | null;
    const expiry = Number(localStorage.getItem('expiry'));

    if (!loggedIn || !role || !expiry) {
      this.clearSession();
      return;
    }

    if (Date.now() > expiry) {
      this.clearSession();
      return;
    }

    this.loggedIn = true;
    this.role = role;
  }

  logout(): void {
    this.clearSession();
  }

  private clearSession(): void {
    this.loggedIn = false;
    this.role = null;
    localStorage.clear();
  }

  isAuthenticated(): boolean {
    const expiry = Number(localStorage.getItem('expiry'));

    if (!expiry || Date.now() > expiry) {
      this.clearSession();
      return false;
    }

    return this.loggedIn;
  }

  isAdmin(): boolean {
    return this.role === 'admin';
  }

  getRole(): UserRole | null {
    return this.role;
  }
}
