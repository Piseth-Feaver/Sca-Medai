import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { Observable } from 'rxjs';
import { DashboardService } from '../../core/data.service';
import { TelegramItem } from '../../core/models';
import { MatDialog } from '@angular/material/dialog';
import { DeleteDialogComponent } from '../../core/dialogs/delete-dialog.component';
import { EditTelegramDialogComponent } from './dialogs/edit-telegram-dialog.component';

@Component({
    selector: 'app-telegram',
    standalone: true,
    imports: [CommonModule, MatTableModule, MatCardModule],
    templateUrl: './telegram.component.html',
})
export class TelegramComponent implements OnInit {
    dataSource$!: Observable<TelegramItem[]>;
    displayedColumns: string[] = ['id', 'name', 'link', 'botId', 'isActive', 'post'];

    constructor(
        public dashboardService: DashboardService,
        private dialog: MatDialog
    ) { }

    ngOnInit(): void {
        this.dashboardService.fetchTelegram();
        this.dataSource$ = this.dashboardService.getTelegramData();
    }

    deleteItem(id: number): void {
        const dialogRef = this.dialog.open(DeleteDialogComponent);

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.dashboardService.deleteTelegramItem(id);
            }
        });
    }

    editItem(item: TelegramItem): void {
        const dialogRef = this.dialog.open(EditTelegramDialogComponent, {
            data: item,
            width: '500px'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.dashboardService.updateTelegramItem(result);
            }
        });
    }

    addItem(): void {
        const dialogRef = this.dialog.open(EditTelegramDialogComponent, {
            data: {}, // Pass empty object for creation
            width: '500px'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.dashboardService.addTelegramItem(result);
            }
        });
    }
}

