/** Hình dạng dữ liệu do GET /api/trends trả về (trend_listener.listen hoặc trend_demo.replay). */
export type TrendSignal = {
 kind: string; title: string; source: string; url: string; date: string; topic?: string;
 outlets?: number; daily?: number[]; velocity?: number; rising?: boolean; is_new?: boolean; action_24h?: string;
 views?: number; likes?: number; comments?: number; shares?: number;
};

export type FeedSrc = 'news' | 'fb_group' | 'tiktok' | 'threads' | 'maps' | 'youtube' | 'fanpage' | 'gtrends' | 'brand';
export type FeedStatus =
 | { kind: 'pending' } | { kind: 'clustered'; cluster: string; title: string } | { kind: 'duplicate'; of: string }
 | { kind: 'dropped'; reason: string } | { kind: 'channel'; channel: string } | { kind: 'action' };
export type FeedItem = { id: number; at: string; src: FeedSrc; source: string; text: string; views?: number; status: FeedStatus };
export type ScanLog = { no: number; at: string; fresh: number; duplicates: number; dropped: number; touched: number; alerts: number };
export type SentAlert = { at: string; level: 'crisis' | 'rising' | 'digest'; text: string };

export type TrendSnapshot = {
 scanned_at?: string | null; next_scan?: string | null; product?: string; industry?: string; competitors?: string[];
 signals?: TrendSignal[]; crisis?: TrendSignal[]; google_trends?: string[]; social?: TrendSignal[]; facebook?: TrendSignal[];
 feed?: FeedItem[]; scans?: ScanLog[]; alerts?: SentAlert[];
 totals?: { collected: number; duplicates: number; dropped: number; clustered: number; alerts: number };
};

export type TelegramStatus = { enabled: boolean; linked: boolean; bot: string };
