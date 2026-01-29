import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatTableModule } from '@angular/material/table';
import { MatCardModule } from '@angular/material/card';
import { Observable } from 'rxjs';
import { DashboardService } from '../../core/data.service';
import { MediaItem } from '../../core/models';

@Component({
    selector: 'app-media',
    standalone: true,
    imports: [CommonModule, MatTableModule, MatCardModule],
    templateUrl: './media.component.html',
})
export class MediaComponent implements OnInit {
    dataSource$!: Observable<MediaItem[]>;
    displayedColumns: string[] = ['id', 'type'];

    constructor(private dashboardService: DashboardService) { }

    ngOnInit(): void {
        this.dataSource$ = this.dashboardService.getMediaData();
    }
}
