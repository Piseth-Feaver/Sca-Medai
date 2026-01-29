import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormsModule } from '@angular/forms';
import { DashboardService } from '../../../core/data.service';
import { FacebookItem, TelegramItem } from '../../../core/models';
import { Observable } from 'rxjs';

@Component({
  selector: 'app-post-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatCheckboxModule,
    FormsModule
  ],
  template: `
    <h2 mat-dialog-title>Select Destinations</h2>
    <mat-dialog-content class="min-w-[400px]">
      <p class="mb-4 text-gray-600">Select where you want to post the selected content:</p>

      <div class="mb-6">
        <h3 class="font-semibold text-gray-800 mb-2 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-blue-600"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
          Facebook Pages
        </h3>
        <div class="space-y-1 pl-6">
          <mat-checkbox *ngFor="let item of facebookItems" [(ngModel)]="selectedFacebook[item.id]">
            {{item.name}}
          </mat-checkbox>
        </div>
      </div>

      <div>
        <h3 class="font-semibold text-gray-800 mb-2 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-sky-500"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
          Telegram Channels
        </h3>
        <div class="space-y-1 pl-6">
           <mat-checkbox *ngFor="let item of telegramItems" [(ngModel)]="selectedTelegram[item.id]">
            {{item.name}}
          </mat-checkbox>
        </div>
      </div>

    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancel</button>
      <button mat-raised-button color="primary" (click)="post()" [disabled]="!hasSelection()">Post</button>
    </mat-dialog-actions>
  `
})
export class PostDialogComponent implements OnInit {
  facebookItems: FacebookItem[] = [];
  telegramItems: TelegramItem[] = [];

  selectedFacebook: { [id: number]: boolean } = {};
  selectedTelegram: { [id: number]: boolean } = {};

  constructor(
    private dashboardService: DashboardService,
    private dialogRef: MatDialogRef<PostDialogComponent>
  ) { }

  ngOnInit(): void {
    this.dashboardService.getFacebookData().subscribe(data => this.facebookItems = data);
    this.dashboardService.getTelegramData().subscribe(data => this.telegramItems = data);
  }

  hasSelection(): boolean {
    return Object.values(this.selectedFacebook).some(v => v) ||
      Object.values(this.selectedTelegram).some(v => v);
  }

  post(): void {
    const selectedFB = this.facebookItems.filter(item => this.selectedFacebook[item.id]);
    const selectedTG = this.telegramItems.filter(item => this.selectedTelegram[item.id]);

    this.dialogRef.close({ facebook: selectedFB, telegram: selectedTG });
  }
}
