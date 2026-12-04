import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Client } from '../models';

@Injectable({ providedIn: 'root' })
export class ClientService {
  private readonly API = 'http://localhost:5000/api/clients';

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Client[]>(this.API);
  }

  getById(id: number) {
    return this.http.get<Client>(`${this.API}/${id}`);
  }

  create(data: { name: string; email: string; phone?: string; company?: string }) {
    return this.http.post<Client>(this.API, data);
  }

  update(id: number, data: { name: string; email: string; phone?: string; company?: string }) {
    return this.http.put<Client>(`${this.API}/${id}`, data);
  }

  delete(id: number) {
    return this.http.delete(`${this.API}/${id}`);
  }
}
