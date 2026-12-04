import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { Client, Project } from '../../../core/models';
import { ProjectService } from '../../../core/services/project.service';
import { ClientService } from '../../../core/services/client.service';

@Component({
  selector: 'app-project-form',
  standalone: true,
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatSelectModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ isEdit ? 'Edit' : 'New' }} Project</h2>
    <mat-dialog-content>
      <form [formGroup]="form" id="projectForm" (ngSubmit)="onSubmit()">
        @if (!isEdit) {
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Client</mat-label>
            <mat-select formControlName="clientId">
              @for (c of clients; track c.id) {
                <mat-option [value]="c.id">{{ c.name }} {{ c.company ? '(' + c.company + ')' : '' }}</mat-option>
              }
            </mat-select>
            <mat-error>Required</mat-error>
          </mat-form-field>
        }

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Project Title</mat-label>
          <input matInput formControlName="title" />
          <mat-error>Required</mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description (optional)</mat-label>
          <textarea matInput formControlName="description" rows="3"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Hourly Rate (₪)</mat-label>
          <input matInput type="number" formControlName="hourlyRate" />
          <mat-error>Required</mat-error>
        </mat-form-field>

        @if (isEdit) {
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Status</mat-label>
            <mat-select formControlName="status">
              <mat-option value="Active">Active</mat-option>
              <mat-option value="Completed">Completed</mat-option>
              <mat-option value="OnHold">On Hold</mat-option>
            </mat-select>
          </mat-form-field>
        }
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" type="submit" form="projectForm" [disabled]="form.invalid">
        {{ isEdit ? 'Update' : 'Create' }}
      </button>
    </mat-dialog-actions>
  `,
  styles: ['.full-width { width: 100%; margin-bottom: 8px; } mat-dialog-content { min-width: 420px; }']
})
export class ProjectFormComponent implements OnInit {
  isEdit: boolean;
  clients: Client[] = [];
  form = this.fb.group({
    clientId: [0],
    title: ['', Validators.required],
    description: [''],
    hourlyRate: [0, [Validators.required, Validators.min(1)]],
    status: ['Active']
  });

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private clientService: ClientService,
    private dialogRef: MatDialogRef<ProjectFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Project | undefined
  ) {
    this.isEdit = !!data;
  }

  ngOnInit() {
    if (!this.isEdit) {
      this.clientService.getAll().subscribe(c => this.clients = c);
      this.form.get('clientId')!.addValidators(Validators.required);
    }
    if (this.data) {
      this.form.patchValue(this.data);
    }
  }

  onSubmit() {
    if (this.form.invalid) return;
    const { clientId, title, description, hourlyRate, status } = this.form.value as any;

    const request = this.isEdit
      ? this.projectService.update(this.data!.id, { title, description, hourlyRate, status })
      : this.projectService.create({ clientId, title, description, hourlyRate });

    request.subscribe({ next: () => this.dialogRef.close(true) });
  }
}
