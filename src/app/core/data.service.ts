import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { FacebookItem, TelegramItem, ContentItem, MediaItem, HistoryRecord } from './models';

@Injectable({
    providedIn: 'root'
})
export class DashboardService {
    private apiUrl = 'https://sca-media-api.seng-vannak-eventhub.workers.dev';
    // private apiUrl = 'http://localhost:8787';
    public R2 = 'https://pub-f0722c7bb6a14f7396ecce4112c689a8.r2.dev/';

    private facebookData = new BehaviorSubject<FacebookItem[]>([]);
    private telegramData = new BehaviorSubject<TelegramItem[]>([]);
    private contentData = new BehaviorSubject<ContentItem[]>([]);

    constructor(private http: HttpClient) {
    }


    // --- Facebook ---
    fetchFacebook() {
        this.http.get<FacebookItem[]>(`${this.apiUrl}/facebook`).subscribe(data => {
            this.facebookData.next(data);
        });
    }

    getFacebookData(): Observable<FacebookItem[]> {
        return this.facebookData.asObservable();
    }

    addFacebookItem(item: Partial<FacebookItem>): void {
        this.http.post(`${this.apiUrl}/facebook`, item).subscribe(() => this.fetchFacebook());
    }

    updateFacebookItem(item: FacebookItem): void {
        this.http.put(`${this.apiUrl}/facebook/${item.id}`, item).subscribe(() => this.fetchFacebook());
    }

    deleteFacebookItem(id: number | string): void {
        this.http.delete(`${this.apiUrl}/facebook/${id}`).subscribe(() => this.fetchFacebook());
    }

    toggleFacebookStatus(id: number | string): void {
        const item = this.facebookData.value.find(i => i.id === id);
        if (item) {
            const updatedStatus = item.status === 'active' ? 'inactive' : 'active';
            this.http.put(`${this.apiUrl}/facebook/${id}`, { ...item, status: updatedStatus })
                .subscribe(() => this.fetchFacebook());
        }
    }

    // --- Telegram ---
    fetchTelegram() {
        this.http.get<TelegramItem[]>(`${this.apiUrl}/telegram`).subscribe(data => {
            this.telegramData.next(data);
        });
    }

    getTelegramData(): Observable<TelegramItem[]> {
        return this.telegramData.asObservable();
    }

    addTelegramItem(item: Partial<TelegramItem>): void {
        this.http.post(`${this.apiUrl}/telegram`, item).subscribe(() => this.fetchTelegram());
    }

    updateTelegramItem(item: TelegramItem): void {
        this.http.put(`${this.apiUrl}/telegram/${item.id}`, item).subscribe(() => this.fetchTelegram());
    }

    deleteTelegramItem(id: number | string): void {
        this.http.delete(`${this.apiUrl}/telegram/${id}`).subscribe(() => this.fetchTelegram());
    }

    toggleTelegramStatus(id: number | string): void {
        const item = this.telegramData.value.find(i => i.id === id);
        if (item) {
            const updatedStatus = item.status === 'active' ? 'inactive' : 'active';
            this.http.put(`${this.apiUrl}/telegram/${id}`, { ...item, status: updatedStatus })
                .subscribe(() => this.fetchTelegram());
        }
    }

    // --- Content ---
    fetchContent() {
        this.http.get<ContentItem[]>(`${this.apiUrl}/content`).subscribe(data => {
            this.contentData.next(data);
        });
    }

    getContentData(): Observable<ContentItem[]> {
        return this.contentData.asObservable();
    }

    addContentItem(item: Partial<ContentItem>): void {
        this.http.post<any>(`${this.apiUrl}/content`, item).subscribe(response => {
            // Check if response has meta.last_row_id (D1 format) or results[0].id
            const contentId = response.meta?.last_row_id;

            if (contentId && item.media && item.media.length > 0) {
                // Sequential upload of media files
                const uploadPromises = item.media
                    .filter(m => m.file)
                    .map(m => this.uploadMedia(contentId, m.file!, m.type).toPromise());

                Promise.all(uploadPromises).then(() => this.fetchContent());
            } else {
                this.fetchContent();
            }
        });
    }

    updateContentItem(item: ContentItem): void {
        this.http.put(`${this.apiUrl}/content/${item.id}`, item).subscribe(() => this.fetchContent());
    }

    deleteContentItem(id: number | string): void {
        this.http.delete(`${this.apiUrl}/content/${id}`).subscribe(() => this.fetchContent());
    }

    // --- Media ---
    getMediaData(contentId?: number): Observable<MediaItem[]> {
        const url = contentId ? `${this.apiUrl}/media?content_id=${contentId}` : `${this.apiUrl}/media`;
        return this.http.get<MediaItem[]>(url);
    }

    uploadMedia(contentId: number, file: File, type: 'Video' | 'Image'): Observable<any> {
        const formData = new FormData();
        formData.append('file', file);
        formData.append('content_id', contentId.toString());
        formData.append('type', type);

        return this.http.post(`${this.apiUrl}/media`, formData);
    }

    deleteMedia(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/media/${id}`);
    }

    // --- History & Publishing ---
    getHistoryData(contentId?: number): Observable<HistoryRecord[]> {
        const url = contentId ? `${this.apiUrl}/history?content_id=${contentId}` : `${this.apiUrl}/history`;
        return this.http.get<HistoryRecord[]>(url);
    }

    updateHistoryStatus(id: number, status: string): Observable<any> {
        return this.http.put(`${this.apiUrl}/history/${id}`, { status });
    }

    postContentToDestinations(contentItems: ContentItem[], destinations: { facebook: FacebookItem[], telegram: TelegramItem[] }): void {
        contentItems.forEach(item => {
            const payload = {
                content_id: item.id,
                facebook_ids: destinations.facebook.map(d => d.id),
                telegram_ids: destinations.telegram.map(d => d.id),
                status: 'Progress'
            };

            this.http.post(`${this.apiUrl}/history`, payload).subscribe({
                next: () => console.log(`Posted content ${item.id} successfully`),
                error: (err) => console.error(`Failed to post content ${item.id}`, err)
            });
        });
    }

    postContentToFacebook(contentId: string | number): void {
        // Simplified for single platform
        const payload = {
            content_id: contentId,
            facebook_ids: this.facebookData.value.filter(f => f.status === 'active').map(f => f.id),
            status: 'Progress'
        };
        this.http.post(`${this.apiUrl}/history`, payload).subscribe();
    }

    postContentToTelegram(contentId: string | number): void {
        // Simplified for single platform
        const payload = {
            content_id: contentId,
            telegram_ids: this.telegramData.value.filter(t => t.status === 'active').map(t => t.id),
            status: 'Progress'
        };
        this.http.post(`${this.apiUrl}/history`, payload).subscribe();
    }
}
