import { Component, Inject, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTabsModule } from '@angular/material/tabs';
import { ContentItem, MediaItem, HistoryRecord, FacebookItem, TelegramItem } from '../../../core/models';
import { DashboardService } from '../../../core/data.service';

@Component({
    selector: 'app-history-dialog',
    standalone: true,
    imports: [
        CommonModule,
        MatDialogModule,
        MatButtonModule,
        MatIconModule,
        MatTabsModule
    ],
    templateUrl: './history-dialog.component.html',
})
export class HistoryDialogComponent implements OnInit {
    mediaItems: MediaItem[] = [];
    historyRecords: HistoryRecord[] = [];
    facebookItems: FacebookItem[] = [];
    telegramItems: TelegramItem[] = [];
    expandedRecords = new Set<number>();
    R2 = '';

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: { content: ContentItem },
        private dialogRef: MatDialogRef<HistoryDialogComponent>,
        private dashboardService: DashboardService,
        private cdr: ChangeDetectorRef
    ) {
        this.R2 = this.dashboardService.R2;
    }

    ngOnInit(): void {
        this.loadHistory();
        this.loadFacebook();
        this.loadTelegram();
    }

    loadFacebook() {
      this.dashboardService.fetchFacebook();
      this.dashboardService.getFacebookData().subscribe(media => {
        this.facebookItems = media;
        this.cdr.detectChanges();
      });
    }

  loadTelegram() {
    this.dashboardService.fetchTelegram();
    this.dashboardService.getTelegramData().subscribe(media => {
      this.telegramItems = media;
      this.cdr.detectChanges();
    });
  }

    loadMedia(): void {
        if (this.data.content.id) {
            this.dashboardService.getMediaData(this.data.content.id).subscribe(media => {
                this.mediaItems = media;
                this.cdr.detectChanges();
            });
        }
    }

    loadHistory(): void {
        if (this.data.content.id) {
            this.dashboardService.getHistoryData(this.data.content.id).subscribe(history => {
                this.historyRecords = history;
                console.log('History Records:', this.historyRecords);
                this.cdr.detectChanges();
            });
        }
    }

    getPlatformName(id: number, type: 'Facebook' | 'Telegram', ): string {
        if (type === 'Facebook') {
            const item = this.facebookItems.find(f => f.id == id);
            return item ? item.name : `FB ID: ${id}`;
        } else {
            const item = this.telegramItems.find(t => t.id == id);
            return item ? item.name : `TG ID: ${id}`;
        }
    }

    getPlatformLink(id: number, type: 'Facebook' | 'Telegram'): string | null {
        if (type === 'Facebook') {
            const item = this.facebookItems.find(f => f.id == id);
            return item ? item.link : null;
        } else {
            const item = this.telegramItems.find(t => t.id == id);
            return item ? item.link : null;
        }
    }

    toggleExpand(recordId: number): void {
        if (this.expandedRecords.has(recordId)) {
            this.expandedRecords.delete(recordId);
        } else {
            this.expandedRecords.add(recordId);
        }
        this.cdr.detectChanges();
    }

    isExpanded(recordId: number): boolean {
        return this.expandedRecords.has(recordId);
    }

    getRecordPlatformNames(record: HistoryRecord): string {
        if (!record.platforms || record.platforms.length === 0) {
            return 'No platforms';
        }
        return record.platforms
            .map(p => this.getPlatformName(p.platform_id, p.type))
            .join(', ');
    }
}
