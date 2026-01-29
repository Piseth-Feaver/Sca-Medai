import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { Observable } from 'rxjs';
import { DashboardService } from '../../core/data.service';
import { ContentItem } from '../../core/models';

import { MatCheckboxModule } from '@angular/material/checkbox';
import { SelectionModel } from '@angular/cdk/collections';
import { MatDialog } from '@angular/material/dialog';
import { PostDialogComponent } from './dialogs/post-dialog.component';
import { CreateContentDialogComponent } from './dialogs/create-content-dialog.component';
import { HistoryDialogComponent } from './dialogs/history-dialog.component';
import { MediaDialogComponent } from './dialogs/media-dialog.component';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
    selector: 'app-content',
    standalone: true,
    imports: [
        CommonModule,
        MatTableModule,
        MatCardModule,
        MatCheckboxModule,
        FormsModule,
        MatFormFieldModule,
        MatInputModule,
    ],
    templateUrl: './content.component.html',
})
export class ContentComponent implements OnInit {
    dataSource$!: Observable<ContentItem[]>;
    displayedColumns: string[] = ['select', 'id', 'description', 'type', 'actions'];
    selection = new SelectionModel<number>(true, []);
    currentData: ContentItem[] = [];

    constructor(
        private dashboardService: DashboardService,
        private dialog: MatDialog
    ) { }

    ngOnInit(): void {
        this.dashboardService.fetchContent();
        this.dashboardService.fetchFacebook();
        this.dashboardService.fetchTelegram();
        this.dataSource$ = this.dashboardService.getContentData();
        this.dataSource$.subscribe(data => {
            this.currentData = data;
        });
    }

    postToFacebook(id: string): void {
        this.dashboardService.postContentToFacebook(id);
    }

    postToTelegram(id: string): void {
        this.dashboardService.postContentToTelegram(id);
    }

    isAllSelected() {
        const numSelected = this.selection.selected.length;
        const numRows = this.currentData.length;
        return numSelected === numRows;
    }

    toggleAllRows() {
        if (this.isAllSelected()) {
            this.selection.clear();
            return;
        }
        this.selection.select(...this.currentData.map(item => item.id));
    }

    postSelected(): void {
        const selectedIds = this.selection.selected;
        const selectedContent = this.currentData.filter(item => selectedIds.includes(item.id));
        if (selectedContent.length === 0) return;

        const dialogRef = this.dialog.open(PostDialogComponent, {
            width: '500px'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.dashboardService.postContentToDestinations(selectedContent, result);
                this.selection.clear();
            }
        });
    }

    openHistoryDialog(content: ContentItem): void {
        this.dialog.open(HistoryDialogComponent, {
            width: '800px',
            maxWidth: '90vw',
            data: { content: content },
            autoFocus: false
        });
    }

    openMediaDialog(content: ContentItem): void {
        const dialogRef = this.dialog.open(MediaDialogComponent, {
            width: '600px',
            maxWidth: '90vw',
            data: { content: content },
            autoFocus: false
        });

        // Refresh content on close to show updated type if it changed
        dialogRef.afterClosed().subscribe(() => {
            this.dashboardService.fetchContent();
        });
    }

    createContent(): void {
        const dialogRef = this.dialog.open(CreateContentDialogComponent, {
            width: '600px',
            maxWidth: '90vw'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.dashboardService.addContentItem(result);
            }
        });
    }

    editContent(item: ContentItem): void {
        const dialogRef = this.dialog.open(CreateContentDialogComponent, {
            width: '600px',
            maxWidth: '90vw',
            data: { content: item }
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.dashboardService.updateContentItem(result);
            }
        });
    }
}
