// Generated from Paracosm public models. Do not edit by hand.
import type { ParacosmChatBlock, ParacosmDescendent } from './ParacosmSlate';
export declare const defaultChatArchiveDays = 30;
export declare const maxChatArchiveDays = 36500;
export declare const chatPageSize = 40;
export declare const minChatBlockHeight = 230;
export declare const maxChatBlockHeight = 2000;
export declare const defaultChatBlockHeight = 440;
export declare const chatBlockHeight: (height?: number) => number;
export declare const validBlockId: (id: unknown) => id is string;
export declare const createChatBlock: (id: string) => ParacosmChatBlock;
export interface ChatMessage {
    id: number;
    author: {
        id: string;
        name: string;
    };
    content: ParacosmDescendent[];
    createdAt: number;
    editedAt?: number;
    archived: boolean;
    owned: boolean;
    pinned: boolean;
    reply?: {
        id: number;
        author: string;
        authorId?: string;
        text: string;
    };
    reactions: {
        emoji: string;
        count: number;
        selected: boolean;
    }[];
}
export interface ChatHistory {
    messages: ChatMessage[];
    pins: ChatMessage[];
    older: boolean;
    newer: boolean;
    read?: ChatReadPosition | null;
}
export interface ChatReadPosition {
    through: number;
    firstUnread?: number;
}
export interface ChatPageStatus {
    pageId: number;
    unread: boolean;
}
export interface ChatHistoryQuery {
    before?: number;
    after?: number;
    around?: number;
}
export type ChatAction = {
    action: 'edit';
    content: ParacosmDescendent[];
} | {
    action: 'pin';
    pinned: boolean;
} | {
    action: 'react';
    emoji: string;
    selected: boolean;
};
export declare const chatGroupHandles: readonly ["everyone", "here", "online"];
export declare const reservedChatUsername: (username: string) => boolean;
export interface ChatMention {
    id: number;
    pageId: number;
    pageName: string;
    blockId: string;
    messageId: number;
    author: string;
    createdAt: number;
    preview: string;
}
/** Keep rich fragments intact while removing chat blocks from nested containers. */
export declare function withoutNestedChats(nodes: ParacosmDescendent[]): ParacosmDescendent[];
export declare const chatHasContent: (nodes: ParacosmDescendent[]) => boolean;
export declare const chatText: (content: ParacosmDescendent[]) => string;
export declare const chatQuote: (text: string) => string;
