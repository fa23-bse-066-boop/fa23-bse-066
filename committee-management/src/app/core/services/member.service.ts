import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class MemberService {
  private url = `${environment.apiUrl}/members`;

  constructor(private http: HttpClient) {}

  getAll(filters?: any): Observable<{ data: User[]; total: number }> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(k => {
        if (filters[k]) {
          params = params.set(k, filters[k]);
        }
      });
    }
    return this.http.get<{ data: User[]; total: number }>(this.url, { params });
  }

  getOne(id: string): Observable<User> {
    return this.http.get<User>(`${this.url}/${id}`);
  }

  create(data: Partial<User>): Observable<User> {
    return this.http.post<User>(this.url, data);
  }

  update(id: string, data: Partial<User>): Observable<User> {
    return this.http.put<User>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  toggleStatus(id: string, active: boolean): Observable<User> {
    return this.http.patch<User>(`${this.url}/${id}/status`, { active });
  }

  resetPassword(id: string): Observable<{ tempPassword: string }> {
    return this.http.post<{ tempPassword: string }>(`${this.url}/${id}/reset-password`, {});
  }

  getCommittees(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.url}/${id}/committees`);
  }
}
