import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface AppSettings {
  general: {
    organizationName: string;
    logo?: string;
    timezone: string;
    dateFormat: string;
    fiscalYearStart: number;
  };
  userManagement: {
    defaultRole: string;
    passwordMinLength: number;
    passwordRequireSpecialChars: boolean;
    sessionTimeout: number; // in minutes
  };
  notifications: {
    emailOnMeetingScheduled: boolean;
    emailOnTaskAssigned: boolean;
    inAppAlerts: boolean;
    dailyDigestEmail: boolean;
  };
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private url = `${environment.apiUrl}/settings`;

  constructor(private http: HttpClient) {}

  getSettings(): Observable<AppSettings> {
    return this.http.get<AppSettings>(this.url);
  }

  updateSettings(settings: Partial<AppSettings>): Observable<AppSettings> {
    return this.http.put<AppSettings>(this.url, settings);
  }

  uploadLogo(file: File): Observable<{ logoUrl: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{ logoUrl: string }>(`${this.url}/upload-logo`, formData);
  }

  resetToDefaults(): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.url}/reset`, {});
  }
}
