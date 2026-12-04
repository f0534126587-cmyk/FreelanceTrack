import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { TimeEntry } from '../models';

@Injectable({ providedIn: 'root' })
export class TimeEntryService {
  private readonly API = 'http://localhost:5000/api/timeentries';

  constructor(private http: HttpClient) {}

  getByProject(projectId: number) {
    return this.http.get<TimeEntry[]>(`${this.API}/by-project/${projectId}`);
  }

  create(data: { projectId: number; description: string; hours: number; date: string }) {
    return this.http.post<TimeEntry>(this.API, data);
  }

  delete(id: number) {
    return this.http.delete(`${this.API}/${id}`);
  }
}
