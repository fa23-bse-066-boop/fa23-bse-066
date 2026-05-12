import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Task } from '../models/task.model';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private url = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  getAll(filters?: any): Observable<{ data: Task[]; total: number }> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(k => {
        if (filters[k]) {
          params = params.set(k, filters[k]);
        }
      });
    }
    return this.http.get<{ data: Task[]; total: number }>(this.url, { params });
  }

  getOne(id: string): Observable<Task> {
    return this.http.get<Task>(`${this.url}/${id}`);
  }

  create(data: Partial<Task>): Observable<Task> {
    return this.http.post<Task>(this.url, data);
  }

  update(id: string, data: Partial<Task>): Observable<Task> {
    return this.http.put<Task>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  updateStatus(id: string, status: string): Observable<Task> {
    return this.http.patch<Task>(`${this.url}/${id}/status`, { status });
  }

  addComment(id: string, comment: string): Observable<any> {
    return this.http.post<any>(`${this.url}/${id}/comments`, { comment });
  }

  uploadAttachment(id: string, file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.url}/${id}/attachments`, formData);
  }

  getByStatus(status: string): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.url}?status=${status}`);
  }

  getByAssignee(assigneeId: string): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.url}?assigneeId=${assigneeId}`);
  }

  getByCommittee(committeeId: string): Observable<Task[]> {
    return this.http.get<Task[]>(`${this.url}?committeeId=${committeeId}`);
  }
}
