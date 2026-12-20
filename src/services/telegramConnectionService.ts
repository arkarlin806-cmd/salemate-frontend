
import api from './api';

export interface AiAgent {
    id: number;
    name: string;
    slug: string;
    is_active: boolean;
}

export interface TelegramConnection {
    id: number;
    ai_agent_id: number;
    name: string;
    channel: string;
    external_account_id: string;
    bot_username: string;
    is_active: boolean;
    connected_at: string | null;
    agent?: AiAgent;
}

const telegramConnectionService = {
    getAgents: () =>
        api.get('/admin/ai-agents'),

    getConnections: () =>
        api.get('/admin/channel-connections'),

    connect: (data: {
        ai_agent_id: number;
        name: string;
        bot_token: string;
    }) =>
        api.post('/admin/channel-connections', data),

    toggleStatus: (id: number) =>
        api.patch(`/admin/channel-connections/${id}/toggle-status`),

    disconnect: (id: number) =>
        api.delete(`/admin/channel-connections/${id}`),
};

export default telegramConnectionService;
