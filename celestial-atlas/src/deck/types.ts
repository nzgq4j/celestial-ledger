// BlueDeck shapes, as the server (/api/admin/deck, lib/bluedeck-views.ts) sends them.

export type ColumnType = 'following' | 'notifications' | 'mentions' | 'search' | 'feed' | 'list' | 'profile' | 'likes' | 'outbox';
export type Width = 'narrow' | 'medium' | 'wide';
export type Reason = 'like' | 'repost' | 'follow' | 'mention' | 'reply' | 'quote';

export interface Filters {
  include: string[]; exclude: string[]; author: string; tag: string; domain: string; lang: string; since: string;
  media: boolean; hideReplies: boolean; hideReposts: boolean; minLikes: number;
}
export interface ColumnDef {
  id: string; type: ColumnType; account: string | null; title: string; query: string; feed: string; actor: string;
  reasons: Reason[]; width: Width; paused: boolean; filters: Filters;
}
export interface Deck { id?: string; name: string; position: number; columns: ColumnDef[] }
export interface Account {
  id: string; did: string; handle: string; display_name: string | null; avatar: string | null; service: string;
  status: 'active' | 'needs_sign_in'; last_error: string | null;
}

export interface Actor { did: string; handle: string; displayName: string; avatar: string | null }
export interface Segment { text: string; link?: string; mention?: string; tag?: string }
export interface Ref { uri: string; cid: string }
export interface PostEmbed {
  images?: { thumb: string; full: string; alt: string }[];
  external?: { uri: string; title: string; description: string; thumb: string | null };
  video?: { thumb: string | null; alt: string };
  record?: { uri: string; cid: string; author: Actor; text: string; createdAt: string } | { unavailable: true; uri: string };
}
export interface DeckPost {
  uri: string; cid: string; url: string; author: Actor; text: string; segments: Segment[]; createdAt: string; langs: string[];
  counts: { replies: number; reposts: number; likes: number; quotes: number };
  viewer: { like: string | null; repost: string | null };
  embed: PostEmbed | null; warn: string[]; replyRefs: { root: Ref; parent: Ref }; isReply: boolean;
}
export interface FeedItem { key: string; post: DeckPost; repostBy?: Actor; replyTo?: Actor; at: string }
export interface NotificationItem {
  key: string; reason: string; author: Actor; at: string; isRead: boolean; post: DeckPost | null; subjectUri: string | null;
}
export type Item = FeedItem | NotificationItem;
export const isNotification = (i: Item): i is NotificationItem => 'reason' in i;

export interface ProfileView extends Actor {
  description: string; banner: string | null; followers: number; follows: number; posts: number;
  viewer: { following: string | null; followedBy: boolean; muted: boolean; blocking: string | null; blockedBy: boolean };
}
export interface ThreadView { parents: DeckPost[]; post: DeckPost | null; replies: { post: DeckPost; depth: number }[] }

export interface DeckImage { path: string; alt: string; mime: 'image/jpeg' | 'image/png'; width: number; height: number }
export interface LinkCard { uri: string; title: string; description: string; image: string | null }
export type OutboxStatus = 'draft' | 'scheduled' | 'sending' | 'published' | 'needs_attention' | 'cancelled';
export interface OutboxPost {
  id: string; account_id: string; status: OutboxStatus; text: string; langs: string[]; images: DeckImage[];
  reply: { root: Ref; parent: Ref } | null; quote: Ref | null; link_card: LinkCard | null;
  scheduled_at: string | null; time_zone: string | null; post_uri: string | null; post_url: string | null;
  published_at: string | null; error: string | null; created_at: string; updated_at: string;
}
