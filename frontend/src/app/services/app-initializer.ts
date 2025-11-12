import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { ConfigService } from './config.service';

@Injectable({
  providedIn: 'root'
})
export class AppInitializerService {
  private storage: Storage = localStorage;
  private readonly portalRedirectUrl = "https://portal-hml.grupojacto.com.br/panel/network/home";

  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
    private readonly http: HttpClient
  ) { }

  async initialize(): Promise<void> {
    console.log("appinitializer funfou")
    try {
      this.cleanupOldToken();
      const token = this.getTokenFromUrl();
      if (token) {
        this.removeTokenFromUrl();
        await this.signInWithToken(token);
      } else {
        const storedToken = this.getToken("token");
        if (storedToken && this.isValidJWT(storedToken) ) {
          console.log("Token válido encontrado no storage.");
        } else {
          this.redirectToPortal();
          return;
        }
      }
    } catch (error) {
      alert("erro !!!!")
      console.error(error);
      this.redirectToPortal();
      return;
    } finally {
      this.removeAppLoader();
    }
  }

  private getTokenFromUrl(): string | null {
    const queryString = window.location.search;
    if (!queryString) return null;

    const params = queryString.substring(1);
    const tokenMatch = params.match(/(?:^|&)token=([^&]*)/);

    if (tokenMatch && tokenMatch[1]) {
      return decodeURIComponent(tokenMatch[1]);
    }
    return null;
  }

  private async signInWithToken(token: string): Promise<void> {
    try {
      const apiUrl = this.configService.getApiUrl();

      const response = await firstValueFrom(
        this.http.post<{ access_token?: string }>(`${apiUrl}/auth/sign-in`, { token })
      );

      const accessToken = response.access_token;
      if (accessToken) {
        this.authService.setToken(accessToken);
      } else {
        throw new Error("Token de acesso não recebido");
      }
    } catch (error: any) {
      console.error("Erro no sign-in:", error);
      console.error("Mensagem do erro:", error.message ?? error);
      throw error;
    }
  }

  private removeTokenFromUrl(): void {
    const url = new URL(window.location.href);
    url.searchParams.delete("token");
    window.history.replaceState({}, document.title, url.toString());
  }

  private redirectToPortal(): void {
    window.location.href = this.portalRedirectUrl;
  }

  private removeAppLoader(): void {
    const loader = document.getElementById(
      "before-init-2f7c1e2a-3b4d-4e6a-9c8b-1a2f3e4d5b6c"
    );
    if (loader) {
      loader.remove();
    }
  }

  private cleanupOldToken(): void {
    try {
      const rawToken = localStorage.getItem('token');
      if (rawToken && rawToken.startsWith('"') && rawToken.endsWith('"')) {
        localStorage.removeItem('token');
      }
    } catch (error) {
      console.error('Erro ao limpar:', error);
    }
  }

  getToken(key: string): string | null {
    try {
      const token = this.storage.getItem(key);
      if (token) {
        console.log("Token recuperado");
      }
      return token;
    } catch (error) {
      console.error(`Erro ao recuperar token`, error);
      return null;
    }
  }

  private isValidJWT(token: string): boolean {
    try {
      const parts = token.split(".");
      if (parts.length !== 3) {
        return false;
      }
      const payload = JSON.parse(atob(parts[1]));
      const now = Math.floor(Date.now() / 1000);

      return payload.exp > now;
    } catch (error) {
      console.error(error);
      return false;
    }
  }
}
