import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatTableModule } from '@angular/material/table';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Project } from '../../../core/models';
import { ProjectService } from '../../../core/services/project.service';
import { ProjectFormComponent } from '../project-form/project-form.component';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [
    CurrencyPipe, DecimalPipe, RouterLink,
    MatCardModule, MatButtonModule, MatIconModule,
    MatDialogModule, MatTableModule, MatSnackBarModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Projects</h1>
        <button mat-raised-button color="primary" (click)="openForm()">
          <mat-icon>add</mat-icon> New Project
        </button>
      </div>

      <mat-card>
        <table mat-table [dataSource]="projects" class="full-width">
          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef>Project</th>
            <td mat-cell *matCellDef="let p">
              <a [routerLink]="['/projects', p.id]" class="project-link">{{ p.title }}</a>
            </td>
          </ng-container>

          <ng-container matColumnDef="client">
            <th mat-header-cell *matHeaderCellDef>Client</th>
            <td mat-cell *matCellDef="let p">{{ p.clientName }}</td>
          </ng-container>

          <ng-container matColumnDef="status">
            <th mat-header-cell *matHeaderCellDef>Status</th>
            <td mat-cell *matCellDef="let p">
              <span [class]="'status-chip ' + p.status">{{ p.status }}</span>
            </td>
          </ng-container>

          <ng-container matColumnDef="hours">
            <th mat-header-cell *matHeaderCellDef>Hours</th>
            <td mat-cell *matCellDef="let p">{{ p.totalHours | number:'1.0-1' }}h</td>
          </ng-container>

          <ng-container matColumnDef="earned">
            <th mat-header-cell *matHeaderCellDef>Earned</th>
            <td mat-cell *matCellDef="let p">{{ p.totalEarned | currency:'ILS':'symbol':'1.0-0' }}</td>
          </ng-container>

          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef></th>
            <td mat-cell *matCellDef="let p">
              <button mat-icon-button [routerLink]="['/projects', p.id]">
                <mat-icon>open_in_new</mat-icon>
              </button>
              <button mat-icon-button (click)="openForm(p)">
                <mat-icon>edit</mat-icon>
              </button>
              <button mat-icon-button color="warn" (click)="deleteProject(p)">
                <mat-icon>delete</mat-icon>
              </button>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr mat-row *matRowDef="let row; columns: columns"></tr>
        </table>

        @if (!projects.length) {
          <div class="empty-state">
            <mat-icon>work_outline</mat-icon>
            <p>No projects yet. Create your first project!</p>
          </div>
        }
      </mat-card>
    </div>
  `,
  styles: [`
    .full-width { width: 100%; }
    .project-link { color: #5e35b1; text-decoration: none; font-weight: 500; }
    .project-link:hover { text-decoration: underline; }
    .empty-state { text-align: center; padding: 48px; color: #999; }
    .empty-state mat-icon { font-size: 3rem; display: block; margin-bottom: 8px; }
  `]
})
export class ProjectListComponent implements OnInit {
  private projectService = inject(ProjectService);
  private dialog = inject(MatDialog);
  private snack = inject(MatSnackBar);

  projects: Project[] = [];
  columns = ['title', 'client', 'status', 'hours', 'earned', 'actions'];

  ngOnInit() { this.loadProjects(); }

  loadProjects() {
    this.projectService.getAll().subscribe(p => this.projects = p);
  }

  openForm(project?: Project) {
    const ref = this.dialog.open(ProjectFormComponent, { width: '500px', data: project });
    ref.afterClosed().subscribe((saved: boolean) => { if (saved) this.loadProjects(); });
  }

  deleteProject(project: Project) {
    if (!confirm(`Delete "${project.title}"?`)) return;
    this.projectService.delete(project.id).subscribe({
      next: () => {
        this.loadProjects();
        this.snack.open('Project deleted', 'OK', { duration: 3000 });
      }
    });
  }
}
