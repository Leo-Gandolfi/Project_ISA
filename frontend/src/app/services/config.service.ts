import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
 
@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  private readonly config = environment;
 
  getApiUrl(): string {
    return this.config.apiUrl;
  }
 
  isProduction(): boolean {
    return this.config.production;
  }
 
  getConfig() {
    return this.config;
  }
} 
