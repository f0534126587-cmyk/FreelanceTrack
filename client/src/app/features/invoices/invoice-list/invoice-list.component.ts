import { Component, OnInit } from '@angular/core';
import { CurrencyPipe, DatePipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Invoice, InvoiceStatus } from '../../../core/models';
import { InvoiceService } from '../../../core/services/invoice.service';

@Component({
  selector: 'app-invoice-list',
  standalone: true,
  imports: [
    CurrencyPipe, DatePipe,
    MatCardModule, MatButtonModule, MatIconModule,
    MatTableModule, MatSelectModule, MatSnackBarModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Invoices</h1>
      </div>

      <mat-card>
        <table mat-table [dataSource]="invoices" class="full-width">
          <ng-container matColumnDef="number">
            <th mat-header-cell *matHeaderCellDef>#</th>
            <td mat-cell *matCellDef="let i"><strong>{{ i.invoiceNumber }}</strong></td>
          </ng-container>

          <ng-container matColumnDef="client">
            <th mat-header-cell *matHeaderCellDef>Client</th>
            <td mat-cell *matCellDef="let i">{{ i.clientName }}</td>
          </ng-container>

          <ng-container matColumnDef="project">
            <th mat-header-cell *matHeaderCellDef>Project</th>
            <td mat-cell *matCellDef="let i">{{ i.projectTitle }}</td>
          </ng-container>

          <ng-container matColumnDef="amount">
            <th mat-header-cell *matHeaderCellDef>Amount</th>
            <td mat-cell *matCellDef="let i">{{ i.amount | currency:'ILS':'symbol':'1.0-0' }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let i">
              <span [class]="'status-chip ' + i.status">{{ i.status }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="dueDate">
            <th mat-header-cell *matHeaderCellDef>Due Date</th>
            <td mat-cell *matCellDef="let i">{{ i.dueDate | date:'dd/MM/yyyy' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>Change Status</th>
            <td mat-cell *matCellDef="let i">
              <mat-select [value]="i.status" (selectionChange)="changeStatus(i, $event.value)" class="status-select">
                <mat-option value="Draft">Draft</mat-option>
                <mat-option value="Sent">Sent</mat-option>
                <mat-option value="Paid">Paid</mat-option>
                <mat-option value="Overdue">Overdue</mat-option>
              </mat-select>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>

        @if (!invoices.length) {
          <div class="empty-state">
            <mat-icon>receipt_long</mat-icon>
            <p>No invoices yet. Generate one from a project page!</p>
          </div>
        }
      </mat-card>
    </div>
  `,
  styles: [`
    .full-width { width: 100%; }
    .status-select { width: 100px; }
    .empty-state { text-align: center; padding: 48px; color: #999; }
    .empty-state mat-icon { font-size: 3rem; display: block; margin-bottom: 8px; }
  `]
})
export class InvoiceListComponent implements OnInit {
  invoices: Invoice[] = [];
  columns = ['number', 'client', 'project', 'amount', 'status', 'dueDate', 'actions'];

  constructor(private invoiceService: InvoiceService, private snack: MatSnackBar) {}

  ngOnInit() { this.loadInvoices(); }

  loadInvoices() {
    this.invoiceService.getAll().subscribe(i => this.invoices = i);
  }

  changeStatus(invoice: Invoice, status: InvoiceStatus) {
    this.invoiceService.updateStatus(invoice.id, status).subscribe({
      next: () => {
        this.loadInvoices();
        this.snack.open(`Invoice marked as ${status}`, 'OK', { duration: 2000 });
      }
    });
  }
}
