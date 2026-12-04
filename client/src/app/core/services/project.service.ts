import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Project, ProjectStatus } from '../models';

@Injectable({ providedIn: 'root' })
export class ProjectService {
  private readonly API = 'http://localhost:5000/api/projects';

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Project[]>(this.API);
  }

  getByClient(clientId: number) {
    return this.http.get<Project[]>(`${this.API}/by-client/${clientId}`);
  }

  getById(id: number) {
    return this.http.get<Project>(`${this.API}/${id}`);
  }

  create(data: { clientId: number; title: string; description?: string; hourlyRate: number }) {
    return this.http.post<Project>(this.API, data);
  }

  update(id: number, data: { title: string; description?: string; status: ProjectStatus; hourlyRate: number }) {
    return this.http.put<Project>(`${this.API}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete(`${this.API}/${id}`);
  }
}
