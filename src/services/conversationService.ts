
import api from './api';

export type ConversationStatus = 'open' | 'pending' | 'resolved';

export type ConversationChannel = 'telegram' | 'viber' | 'website';

export interface ConversationMessage {
    id: number;
    conversation_id: number;
    direction: 'inbound' | 'outbound';
    sender_type: 'customer' | 'ai' | 'human' | 'system';
    message_type: string;
    content: string | null;
    status: string;
    error_message?: string | null;
    created_at: string;
}

export interface Conversation {
    id: number;
    ai_agent_id: number;
    channel_connection_id: number;
    customer_id: number | null;
    external_chat_id: string;
    external_user_id: string | null;
    customer_name: string | null;
    customer_username: string | null;
    status: ConversationStatus;
    last_message_at: string | null;
    order_id: number | null;
    created_at: string;
    updated_at: string;

    agent?: {
        id: number;
        name: string;
    } | null;

    channel_connection?: {
        id: number;
        channel: ConversationChannel;
        name: string;
    } | null;

    messages_count?: number;
    messages?: ConversationMessage[];
}

export interface ConversationFilters {
    search?: string;
    channel?: ConversationChannel;
    status?: ConversationStatus;
    per_page?: number;
    page?: number;
}

interface PaginatedResponse<T> {
    current_page: number;
    data: T[];
    last_page: number;
    per_page: number;
    total: number;
}

interface ConversationListResponse {
    success: boolean;
    data: PaginatedResponse<Conversation>;
}

interface ConversationDetailResponse {
    success: boolean;
    data: {
        conversation: Conversation;
        messages: PaginatedResponse<ConversationMessage>;
    };
}

interface ConversationStatusResponse {
    success: boolean;
    data: Conversation;
}

export const conversationService = {
    // Get all conversations
    getAll: (filters: ConversationFilters = {}) =>
        api.get<ConversationListResponse>(
            '/admin/conversations',
            { params: filters }
        ),

    // Get conversation detail and messages
    getById: (id: number) =>
        api.get<ConversationDetailResponse>(
            `/admin/conversations/${id}`
        ),

    // Update conversation status
    updateStatus: (id: number, status: ConversationStatus) =>
        api.patch<ConversationStatusResponse>(
            `/admin/conversations/${id}/status`,
            { status }
        ),
};
