import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Meeting } from '../models/meeting.model';

@Injectable({ providedIn: 'root' })
export class MeetingService {
  private url = `${environment.apiUrl}/meetings`;

  constructor(private http: HttpClient) {}

  getAll(filters?: any): Observable<{ data: Meeting[]; total: number }> {
    let params = new HttpParams();
    if (filters) {
      Object.keys(filters).forEach(k => {
        if (filters[k]) {
          params = params.set(k, filters[k]);
        }
      });
    }
    return this.http.get<{ data: Meeting[]; total: number }>(this.url, { params });
  }

  getOne(id: string): Observable<Meeting> {
    return this.http.get<Meeting>(`${this.url}/${id}`);
  }

  create(data: Partial<Meeting>): Observable<Meeting> {
    return this.http.post<Meeting>(this.url, data);
  }

  update(id: string, data: Partial<Meeting>): Observable<Meeting> {
    return this.http.put<Meeting>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  markAttendance(id: string, attendance: any): Observable<Meeting> {
    return this.http.post<Meeting>(`${this.url}/${id}/attendance`, attendance);
  }

  addMinutes(id: string, minutes: string): Observable<Meeting> {
    return this.http.post<Meeting>(`${this.url}/${id}/minutes`, { minutes });
  }

  getByCommittee(committeeId: string): Observable<Meeting[]> {
    return this.http.get<Meeting[]>(`${this.url}?committeeId=${committeeId}`);
  }

  getByDateRange(startDate: string, endDate: string): Observable<Meeting[]> {
    return this.http.get<Meeting[]>(`${this.url}?startDate=${startDate}&endDate=${endDate}`);
  }
}
