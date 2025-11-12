import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  constructor() {}

  setToken(token: string): void {
    localStorage.setItem('token', token);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  cleanupOldToken(): void {
    try {
      const rawToken = localStorage.getItem('token');
      if (rawToken && rawToken.startsWith('"') && rawToken.endsWith('"')) {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Erro ao limpar token:', error);
    }
  }

  clearToken(): void {
    localStorage.removeItem('token');
  }
}
