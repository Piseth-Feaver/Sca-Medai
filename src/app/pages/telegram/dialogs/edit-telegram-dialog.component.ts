import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { TelegramItem } from '../../../core/models';

@Component({
  selector: 'app-edit-telegram-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  template: `
    <h2 mat-dialog-title>{{ data.id ? 'Edit Telegram Item' : 'Add Telegram Group' }}</h2>
    <mat-dialog-content class="min-w-[400px]">
      <form [formGroup]="form" class="flex flex-col gap-4 pt-2">
        <mat-form-field appearance="outline">
          <mat-label>Name</mat-label>
          <input matInput formControlName="name">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Link</mat-label>
          <input matInput formControlName="link">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Bot ID / Chat ID</mat-label>
          <input matInput formControlName="chat_id">
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Status</mat-label>
          <mat-select formControlName="status">
            <mat-option value="active">Active</mat-option>
            <mat-option value="inactive">Inactive</mat-option>
          </mat-select>
        </mat-form-field>
      </form>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="save()" [disabled]="form.invalid">{{ data.id ? 'Save' : 'Create' }}</button>
    </mat-dialog-actions>
  `
})
export class EditTelegramDialogComponent {
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<EditTelegramDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Partial<TelegramItem>
  ) {
    this.form = this.fb.group({
      id: [data.id],
      name: [data.name || '', Validators.required],
      link: [data.link || '', Validators.required],
      chat_id: [data.chat_id || ''],
      status: [data.status || 'active']
    });
  }

  save(): void {
    if (this.form.valid) {
      this.dialogRef.close(this.form.value);
    }
  }
}
