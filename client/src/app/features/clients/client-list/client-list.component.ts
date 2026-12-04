import { Component, OnInit } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Client } from '../../../core/models';
import { ClientService } from '../../../core/services/client.service';
import { ClientFormComponent } from '../client-form/client-form.component';

@Component({
  selector: 'app-client-list',
  standalone: true,
  imports: [MatCardModule, MatButtonModule, MatIconModule, MatDialogModule, MatTableModule, MatSnackBarModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Clients</h1>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> New Client
        </button>
      </div>

      <mat-card>
        <table mat-table [dataSource]="clients" class="full-width">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Name</th>
            <td mat-cell *matCellDef="let c">{{ c.name }}</td>
          </ng-container>

          <ng-container matColumnDef="company">
            <th mat-header-cell *matHeaderCellDef>Company</th>
            <td mat-cell *matCellDef="let c">{{ c.company || '—' }}</td>
          </ng-container>

          <ng-container matColumnDef="email">
            <th mat-header-cell *matHeaderCellDef>Email</th>
            <td mat-cell *matCellDef="let c">{{ c.email }}</td>
          </ng-container>

          <ng-container matColumnDef="projects">
            <th mat-header-cell *matHeaderCellDef>Projects</th>
            <td mat-cell *matCellDef="let c">{{ c.projectCount }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let c">
              <button mat-icon-button (click)="openForm(c)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteClient(c)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>

        @if (!clients.length) {
          <div class="empty-state">
            <mat-icon>people_outline</mat-icon>
            <p>No clients yet. Add your first client!</p>
          </div>
        }
      </mat-card>
    </div>
  `,
  styles: [`
    .full-width { width: 100%; }
    .empty-state { text-align: center; padding: 48px; color: #999; mat-icon { font-size: 3rem; display: block; margin-bottom: 8px; } }
  `]
})
export class ClientListComponent implements OnInit {
  clients: Client[] = [];
  columns = ['name', 'company', 'email', 'projects', 'actions'];

  constructor(
    private clientService: ClientService,
    private dialog: MatDialog,
    private snack: MatSnackBar
  ) {}

  ngOnInit() { this.loadClients(); }

  loadClients() {
    this.clientService.getAll().subscribe(c => this.clients = c);
  }

  openForm(client?: Client) {
    const ref = this.dialog.open(ClientFormComponent, { width: '480px', data: client });
    ref.afterClosed().subscribe(saved => { if (saved) this.loadClients(); });
  }

  deleteClient(client: Client) {
    if (!confirm(`Delete "${client.name}"?`)) return;
    this.clientService.delete(client.id).subscribe({
      next: () => {
        this.loadClients();
        this.snack.open('Client deleted', 'OK', { duration: 3000 });
      }
    });
  }
}
