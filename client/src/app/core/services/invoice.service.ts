import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Dashboard, Invoice, InvoiceStatus } from '../models';

@Injectable({ providedIn: 'root' })
export class InvoiceService {
  private readonly API = 'http://localhost:5000/api/invoices';

  constructor(private http: HttpClient) {}

  getAll() {
    return this.http.get<Invoice[]>(this.API);
  }

  getById(id: number) {
    return this.http.get<Invoice>(`${this.API}/${id}`);
  }

  create(data: { projectId: number; dueDate: string; notes?: string }) {
    return this.http.post<Invoice>(this.API, data);
  }

  updateStatus(id: number, status: InvoiceStatus) {
    return this.http.patch<Invoice>(`${this.API}/${id}/status`, { status });
  }

  delete(id: number) {
    return this.http.delete(`${this.API}/${id}`);
  }

  getDashboard() {
    return this.http.get<Dashboard>(`${this.API}/dashboard`);
  }
}
