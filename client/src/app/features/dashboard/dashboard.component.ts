import { Component, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { Dashboard } from '../../core/models';
import { InvoiceService } from '../../core/services/invoice.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CurrencyPipe, MatCardModule, MatIconModule, RouterLink],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Dashboard</h1>
      </div>

      @if (data) {
        <div class="stat-cards">
          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-value">{{ data.totalEarnedThisMonth | currency:'ILS':'symbol':'1.0-0' }}</div>
              <div class="stat-label">Earned This Month</div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-value">{{ data.totalEarnedAllTime | currency:'ILS':'symbol':'1.0-0' }}</div>
              <div class="stat-label">Total Earned</div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-value">{{ data.activeProjects }}</div>
              <div class="stat-label">Active Projects</div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-value pending">{{ data.pendingAmount | currency:'ILS':'symbol':'1.0-0' }}</div>
              <div class="stat-label">Pending ({{ data.pendingInvoices }} invoices)</div>
            </mat-card-content>
          </mat-card>
        </div>

        <mat-card>
          <mat-card-header>
            <mat-card-title>Monthly Earnings (Last 6 months)</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="chart-bars">
              @for (item of data.monthlyEarnings; track item.month) {
                <div class="bar-col">
                  <div class="bar-label">{{ item.amount | currency:'ILS':'symbol':'1.0-0' }}</div>
                  <div class="bar" [style.height.px]="barHeight(item.amount)"></div>
                  <div class="bar-month">{{ formatMonth(item.month) }}</div>
                </div>
              }
              @if (!data.monthlyEarnings.length) {
                <p class="no-data">No paid invoices yet. <a routerLink="/invoices">Create an invoice</a></p>
              }
            </div>
          </mat-card-content>
        </mat-card>
      } @else {
        <p>Loading...</p>
      }
    </div>
  `,
  styles: [`
    .pending { color: #ff9800 !important; }
    .chart-bars { display: flex; align-items: flex-end; gap: 16px; padding: 24px 0; min-height: 160px; }
    .bar-col { display: flex; flex-direction: column; align-items: center; gap: 4px; }
    .bar { width: 48px; background: #3f51b5; border-radius: 4px 4px 0 0; min-height: 4px; transition: height 0.3s; }
    .bar-label { font-size: 0.7rem; color: #666; }
    .bar-month { font-size: 0.75rem; color: #666; }
    .no-data { color: #999; padding: 16px; }
  `]
})
export class DashboardComponent implements OnInit {
  data: Dashboard | null = null;

  constructor(private invoiceService: InvoiceService) {}

  ngOnInit() {
    this.invoiceService.getDashboard().subscribe(d => this.data = d);
  }

  get maxAmount() {
    return Math.max(...(this.data?.monthlyEarnings.map(m => m.amount) ?? [1]), 1);
  }

  barHeight(amount: number): number {
    return (amount / this.maxAmount) * 120;
  }

  formatMonth(month: string): string {
    const [year, m] = month.split('-');
    const date = new Date(+year, +m - 1);
    return date.toLocaleString('default', { month: 'short', year: '2-digit' });
  }
}
