import { Component, Inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DashboardService } from '../../../core/data.service';
import { ContentItem, MediaItem } from '../../../core/models';
import { DeleteDialogComponent } from '../../../core/dialogs/delete-dialog.component';

@Component({
  selector: 'app-media-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatProgressBarModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './media-dialog.component.html',
  styles: [`
    .media-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
      gap: 16px;
      margin-top: 16px;
    }
    .media-item {
      position: relative;
      border-radius: 8px;
      overflow: hidden;
      aspect-ratio: 1;
      background: #f3f4f6;
      border: 1px solid #e5e7eb;
    }
    .media-item img, .media-item video {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .remove-btn {
      position: absolute;
      top: 4px;
      right: 4px;
      background: rgba(255, 255, 255, 0.9);
      color: #ef4444;
      padding: 4px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 1px 3px rgba(0,0,0,0.1);
      border: none;
    }
    .remove-btn:hover {
      background: #ffffff;
    }
    .upload-card {
      border: 2px dashed #d1d5db;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #6b7280;
      transition: all 0.2s;
    }
    .upload-card:hover {
      border-color: #6366f1;
      color: #6366f1;
      background: #f5f3ff;
    }
  `]
})
export class MediaDialogComponent implements OnInit {
  mediaItems: MediaItem[] = [];
  loading = false;
  uploading = false;
  R2 = '';

  constructor(
    private dashboardService: DashboardService,
    private dialog: MatDialog,
    private cdr: ChangeDetectorRef,
    private dialogRef: MatDialogRef<MediaDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { content: ContentItem }
  ) {
    this.R2 = this.dashboardService.R2;
  }

  ngOnInit(): void {
    this.fetchMedia();
  }

  fetchMedia(): void {
    this.loading = true;
    this.dashboardService.getMediaData(this.data.content.id).subscribe({
      next: (items) => {
        this.mediaItems = items;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  get images(): MediaItem[] {
    return this.mediaItems.filter(i => i.type === 'Image');
  }

  get videos(): MediaItem[] {
    return this.mediaItems.filter(i => i.type === 'Video');
  }

  onFileSelected(event: any, type: 'Video' | 'Image'): void {
    const file = event.target.files[0];
    if (file) {
      this.uploading = true;
      this.cdr.detectChanges();
      this.dashboardService.uploadMedia(this.data.content.id, file, type).subscribe({
        next: () => {
          this.uploading = false;
          // Reset input so same file can be picked again
          event.target.value = '';
          // Update parent content type if it was empty or different
          if (this.data.content.type !== type) {
            this.data.content.type = type as 'Video' | 'Image';
            this.dashboardService.updateContentItem({ ...this.data.content });
          }
          this.fetchMedia();
        },
        error: () => {
          this.uploading = false;
          event.target.value = '';
          this.cdr.detectChanges();
        }
      });
    }
  }

  deleteMedia(id: any): void {
    const dialogRef = this.dialog.open(DeleteDialogComponent, {
      width: '400px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.dashboardService.deleteMedia(id).subscribe(() => {
          const deletedItem = this.mediaItems.find(m => m.id === id);
          if (deletedItem) {
            const remainingOfType = this.mediaItems.filter(m => m.type === deletedItem.type && m.id !== id);
            if (remainingOfType.length === 0) {
              const otherType = deletedItem.type === 'Image' ? 'Video' : 'Image';
              const hasOtherType = this.mediaItems.some(m => m.type === otherType);
              if (hasOtherType) {
                this.data.content.type = otherType;
                this.dashboardService.updateContentItem({ ...this.data.content });
              }
            }
          }
          this.fetchMedia();
        });
      }
    });
  }
}
