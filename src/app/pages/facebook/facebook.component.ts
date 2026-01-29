import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { Observable } from 'rxjs';
import { DashboardService } from '../../core/data.service';
import { FacebookItem } from '../../core/models';
import { MatDialog } from '@angular/material/dialog';
import { DeleteDialogComponent } from '../../core/dialogs/delete-dialog.component';
import { EditFacebookDialogComponent } from './dialogs/edit-facebook-dialog.component';

@Component({
    selector: 'app-facebook',
    standalone: true,
    imports: [CommonModule, MatTableModule, MatCardModule],
    templateUrl: './facebook.component.html',
})
export class FacebookComponent implements OnInit {
    dataSource$!: Observable<FacebookItem[]>;
    displayedColumns: string[] = ['id', 'name', 'link', 'botId', 'isActive', 'post'];



    deleteItem(id: number): void {
        const dialogRef = this.dialog.open(DeleteDialogComponent);

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.dashboardService.deleteFacebookItem(id);
            }
        });
    }

    editItem(item: FacebookItem): void {
        const dialogRef = this.dialog.open(EditFacebookDialogComponent, {
            data: item,
            width: '500px'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.dashboardService.updateFacebookItem(result);
            }
        });
    }

    addItem(): void {
        const dialogRef = this.dialog.open(EditFacebookDialogComponent, {
            data: {},
            width: '500px'
        });

        dialogRef.afterClosed().subscribe(result => {
            if (result) {
                this.dashboardService.addFacebookItem(result);
            }
        });
    }

    postItem(id: number): void {

        alert(`Posting item ${id} to Facebook`);
    }

    constructor(
        public dashboardService: DashboardService,
        private dialog: MatDialog
    ) { }

    ngOnInit(): void {
        this.dashboardService.fetchFacebook();
        this.dataSource$ = this.dashboardService.getFacebookData();
    }
}
