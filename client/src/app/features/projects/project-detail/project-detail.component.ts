import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CurrencyPipe, DatePipe, DecimalPipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { Project, TimeEntry } from '../../../core/models';
import { ProjectService } from '../../../core/services/project.service';
import { TimeEntryService } from '../../../core/services/time-entry.service';
import { InvoiceService } from '../../../core/services/invoice.service';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [
    CurrencyPipe, DatePipe, DecimalPipe, ReactiveFormsModule,
    MatCardModule, MatButtonModule, MatIconModule, MatFormFieldModule,
    MatInputModule, MatDatepickerModule, MatNativeDateModule,
    MatTableModule, MatSnackBarModule, MatDividerModule
  ],
  template: `
    <div class="page-container">
      @if (project) {
        <div class="page-header">
          <div>
            <h1>{{ project.title }}</h1>
            <p class="subtitle">{{ project.clientName }} &bull; {{ project.hourlyRate | currency:'ILS':'symbol':'1.0-0' }}/hr &bull;
              <span [class]="'status-chip ' + project.status">{{ project.status }}</span>
            </p>
          </div>
        </div>

        <div class="detail-grid">
          <div class="left-col">
            <mat-card class="summary-card">
              <mat-card-content>
                <div class="summary-row">
                  <span>Total Hours</span>
                  <strong>{{ project.totalHours | number:'1.0-1' }}h</strong>
                </div>
                <mat-divider></mat-divider>
                <div class="summary-row">
                  <span>Total Earned</span>
                  <strong class="earned">{{ project.totalEarned | currency:'ILS':'symbol':'1.0-0' }}</strong>
                </div>
              </mat-card-content>
            </mat-card>

            <mat-card>
              <mat-card-header><mat-card-title>Log Time</mat-card-title></mat-card-header>
              <mat-card-content>
                <form [formGroup]="timeForm" (ngSubmit)="logTime()">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Description</mat-label>
                    <input matInput formControlName="description" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Hours</mat-label>
                    <input matInput type="number" step="0.5" formControlName="hours" />
                  </mat-form-field>

                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Date</mat-label>
                    <input matInput [matDatepicker]="picker" formControlName="date" />
                    <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                    <mat-datepicker #picker></mat-datepicker>
                  </mat-form-field>

                  <button mat-raised-button color="accent" type="submit" [disabled]="timeForm.invalid" class="full-width">
                    Log Hours
                  </button>
                </form>
              </mat-card-content>
            </mat-card>

            <mat-card style="margin-top:16px">
              <mat-card-header><mat-card-title>Generate Invoice</mat-card-title></mat-card-header>
              <mat-card-content>
                <form [formGroup]="invoiceForm" (ngSubmit)="generateInvoice()">
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Due Date</mat-label>
                    <input matInput [matDatepicker]="picker2" formControlName="dueDate" />
                    <mat-datepicker-toggle matSuffix [for]="picker2"></mat-datepicker-toggle>
                    <mat-datepicker #picker2></mat-datepicker>
                  </mat-form-field>
                  <mat-form-field appearance="outline" class="full-width">
                    <mat-label>Notes (optional)</mat-label>
                    <textarea matInput formControlName="notes" rows="2"></textarea>
                  </mat-form-field>
                  <button mat-raised-button color="primary" type="submit" [disabled]="invoiceForm.invalid" class="full-width">
                    <mat-icon>receipt</mat-icon> Generate Invoice ({{ project.totalEarned | currency:'ILS':'symbol':'1.0-0' }})
                  </button>
                </form>
              </mat-card-content>
            </mat-card>
          </div>

          <div class="right-col">
            <mat-card>
              <mat-card-header><mat-card-title>Time Log</mat-card-title></mat-card-header>
              <table mat-table [dataSource]="timeEntries" class="full-width">
                <ng-container matColumnDef="date">
                  <th mat-header-cell *matHeaderCellDef>Date</th>
                  <td mat-cell *matCellDef="let t">{{ t.date | date:'dd/MM/yyyy' }}</td>
                </ng-container>
                <ng-container matColumnDef="description">
                  <th mat-header-cell *matHeaderCellDef>Description</th>
                  <td mat-cell *matCellDef="let t">{{ t.description }}</td>
                </ng-container>
                <ng-container matColumnDef="hours">
                  <th mat-header-cell *matHeaderCellDef>Hours</th>
                  <td mat-cell *matCellDef="let t">{{ t.hours }}h</td>
                </ng-container>
                <ng-container matColumnDef="earned">
                  <th mat-header-cell *matHeaderCellDef>Earned</th>
                  <td mat-cell *matCellDef="let t">{{ t.earned | currency:'ILS':'symbol':'1.0-0' }}</td>
                </ng-container>
                <ng-container matColumnDef="actions">
                  <th mat-header-cell *matHeaderCellDef></th>
                  <td mat-cell *matCellDef="let t">
                    <button mat-icon-button color="warn" (click)="deleteEntry(t)">
                      <mat-icon>delete</mat-icon>
                    </button>
                  </td>
                </ng-container>
                <tr mat-header-row *matHeaderRowDef="timeColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: timeColumns"></tr>
              </table>
              @if (!timeEntries.length) {
                <div class="empty-state">No time entries yet.</div>
              }
            </mat-card>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .subtitle { color: #666; margin-top: 4px; display: flex; align-items: center; gap: 8px; }
    .detail-grid { display: grid; grid-template-columns: 320px 1fr; gap: 16px; }
    .summary-row { display: flex; justify-content: space-between; padding: 12px 0; }
    .earned { color: #2e7d32; font-size: 1.1rem; }
    .full-width { width: 100%; margin-bottom: 8px; }
    .empty-state { text-align: center; padding: 24px; color: #999; }
    @media (max-width: 768px) { .detail-grid { grid-template-columns: 1fr; } }
  `]
})
export class ProjectDetailComponent implements OnInit {
  project: Project | null = null;
  timeEntries: TimeEntry[] = [];
  timeColumns = ['date', 'description', 'hours', 'earned', 'actions'];

  timeForm = this.fb.group({
    description: ['', Validators.required],
    hours: [1, [Validators.required, Validators.min(0.1)]],
    date: [new Date(), Validators.required]
  });

  invoiceForm = this.fb.group({
    dueDate: [new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), Validators.required],
    notes: ['']
  });

  constructor(
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private projectService: ProjectService,
    private timeEntryService: TimeEntryService,
    private invoiceService: InvoiceService,
    private snack: MatSnackBar
  ) {}

  ngOnInit() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.projectService.getById(id).subscribe(p => this.project = p);
    this.loadEntries(id);
  }

  loadEntries(id: number) {
    this.timeEntryService.getByProject(id).subscribe(entries => this.timeEntries = entries);
  }

  logTime() {
    if (this.timeForm.invalid || !this.project) return;
    const { description, hours, date } = this.timeForm.value;
    const dateStr = this.formatDate(date as Date);

    this.timeEntryService.create({ projectId: this.project.id, description: description!, hours: hours!, date: dateStr })
      .subscribe({
        next: () => {
          this.loadEntries(this.project!.id);
          this.projectService.getById(this.project!.id).subscribe(p => this.project = p);
          this.timeForm.patchValue({ description: '', hours: 1 });
          this.snack.open('Time logged!', 'OK', { duration: 2000 });
        }
      });
  }

  deleteEntry(entry: TimeEntry) {
    this.timeEntryService.delete(entry.id).subscribe({
      next: () => {
        this.loadEntries(this.project!.id);
        this.projectService.getById(this.project!.id).subscribe(p => this.project = p);
      }
    });
  }

  generateInvoice() {
    if (this.invoiceForm.invalid || !this.project) return;
    const { dueDate, notes } = this.invoiceForm.value;

    this.invoiceService.create({ projectId: this.project.id, dueDate: this.formatDate(dueDate as Date), notes: notes ?? undefined })
      .subscribe({
        next: (inv) => this.snack.open(`Invoice ${inv.invoiceNumber} created!`, 'OK', { duration: 4000 })
      });
  }

  private formatDate(d: Date): string {
    return d.toISOString().split('T')[0];
  }
}
