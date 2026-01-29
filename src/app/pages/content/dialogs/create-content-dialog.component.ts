import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule } from '@angular/forms';
import { ContentItem, MediaItem } from '../../../core/models';

@Component({
  selector: 'app-create-content-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule
  ],
  templateUrl: './create-content-dialog.component.html',
  styles: [`
    :host { display: block; }
  `]
})
export class CreateContentDialogComponent implements OnInit {
  description: string = '';
  isEditing = false;
  editingId?: number;
  originalHistory?: any[]; // Preserve history
  originalType: 'Image' | 'Video' = 'Image'; // Preserve type
  originalMedia?: MediaItem[]; // Preserve media

  constructor(
    private dialogRef: MatDialogRef<CreateContentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { content?: ContentItem }
  ) { }

  ngOnInit(): void {
    if (this.data && this.data.content) {
      this.isEditing = true;
      this.editingId = this.data.content.id;
      this.description = this.data.content.description || '';
      this.originalHistory = this.data.content.history; // Preserve history
      this.originalType = this.data.content.type || 'Image'; // Preserve type
      this.originalMedia = this.data.content.media; // Preserve media
    }
  }

  save(): void {
    const newItem: Partial<ContentItem> = {
      id: this.editingId,
      description: this.description,
      type: this.originalType,
      history: this.originalHistory,
      media: this.originalMedia
    };

    this.dialogRef.close(newItem);
  }
}
