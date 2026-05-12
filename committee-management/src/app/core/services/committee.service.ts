import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Committee } from '../models/committee.model';

@Injectable({ providedIn: 'root' })
export class CommitteeService {
  private url = `${environment.apiUrl}/committees`;

  constructor(private http: HttpClient) {}

  getAll(filters?: any): Observable<{ data: Committee[]; total: number }> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(k => {
        if (filters[k]) {
          params = params.set(k, filters[k]);
        }
      });
    }
    return this.http.get<{ data: Committee[]; total: number }>(this.url, { params });
  }

  getOne(id: string): Observable<Committee> {
    return this.http.get<Committee>(`${this.url}/${id}`);
  }

  create(data: Partial<Committee>): Observable<Committee> {
    return this.http.post<Committee>(this.url, data);
  }

  update(id: string, data: Partial<Committee>): Observable<Committee> {
    return this.http.put<Committee>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  addMember(id: string, userId: string): Observable<Committee> {
    return this.http.post<Committee>(`${this.url}/${id}/members`, { userId });
  }

  removeMember(id: string, userId: string): Observable<Committee> {
    return this.http.delete<Committee>(`${this.url}/${id}/members/${userId}`);
  }
}
