export interface FacebookItem {
    id: number;
    name: string;
    link: string;
    action_link: string;
    status: 'active' | 'inactive';
}

export interface TelegramItem {
    id: number;
    name: string;
    link: string;
    chat_id: string;
    status: 'active' | 'inactive';
}

export interface ContentItem {
    id: number;
    description: string;
    type: 'Video' | 'Image';
    media?: MediaItem[];
    history?: HistoryRecord[];
}

export interface HistoryRecord {
    id: number;
    content_id: number;
    status: 'Success' | 'Failed' | 'Progress';
    created_at: string;
    platforms?: HistoryDestination[];
    facebook_ids?: number[];
    telegram_ids?: number[];
}

export interface HistoryDestination {
    platform_id: number;
    type: 'Facebook' | 'Telegram';
}

export interface MediaItem {
    id: number | string;
    content_id?: number;
    type: 'Video' | 'Image';
    r2_key?: string;
    url?: string;
    file?: File;
}
