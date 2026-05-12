import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private url = `${environment.apiUrl}/reports`;

  constructor(private http: HttpClient) {}

  getMeetingFrequency(committeeId?: string, startDate?: string, endDate?: string): Observable<any> {
    let params = new HttpParams();
    if (committeeId && committeeId !== 'all') params = params.set('committeeId', committeeId);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<any>(`${this.url}/meeting-frequency`, { params });
  }

  getAttendanceRate(committeeId?: string, startDate?: string, endDate?: string): Observable<any> {
    let params = new HttpParams();
    if (committeeId && committeeId !== 'all') params = params.set('committeeId', committeeId);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<any>(`${this.url}/attendance-rate`, { params });
  }

  getTaskCompletion(committeeId?: string, startDate?: string, endDate?: string): Observable<any> {
    let params = new HttpParams();
    if (committeeId && committeeId !== 'all') params = params.set('committeeId', committeeId);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<any>(`${this.url}/task-completion`, { params });
  }

  getMemberActivity(committeeId?: string, startDate?: string, endDate?: string): Observable<any> {
    let params = new HttpParams();
    if (committeeId && committeeId !== 'all') params = params.set('committeeId', committeeId);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<any>(`${this.url}/member-activity`, { params });
  }

  getSummaryTable(committeeId?: string, startDate?: string, endDate?: string): Observable<any[]> {
    let params = new HttpParams();
    if (committeeId && committeeId !== 'all') params = params.set('committeeId', committeeId);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<any[]>(`${this.url}/summary`, { params });
  }
}
