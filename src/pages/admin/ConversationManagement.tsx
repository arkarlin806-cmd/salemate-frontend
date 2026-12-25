
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
    Search,
    MessageCircle,
    RefreshCw,
    User,
    Clock,
    CheckCircle2,
    AlertCircle,
    X,
    MessageSquare,
    Bot,
} from 'lucide-react';

import {
    conversationService,
    type Conversation,
    type ConversationMessage,
    type ConversationStatus,
    type ConversationChannel,
} from '../../services/conversationService';

const statusStyles: Record<ConversationStatus, string> = {
    open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    resolved: 'bg-slate-100 text-slate-600 border-slate-200',
};

const formatDate = (value?: string | null): string => {
    if (!value) return '—';

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return '—';

    return date.toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
};

const channelLabel = (value?: string): string => {
    if (!value) return 'Unknown';

    return value.charAt(0).toUpperCase() + value.slice(1);
};

export default function ConversationManagement() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selected, setSelected] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<ConversationMessage[]>([]);

    const [search, setSearch] = useState('');

    const [status, setStatus] = useState<ConversationStatus | ''>('');
    const [channel, setChannel] = useState<ConversationChannel | ''>('');

    const [loading, setLoading] = useState<boolean>(true);
    const [detailLoading, setDetailLoading] = useState<boolean>(false);
    const [updating, setUpdating] = useState<boolean>(false);

    const [error, setError] = useState<string>('');

    // Load conversations
    const loadConversations = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await conversationService.getAll({
                search: search || undefined,
                status: status || undefined,
                channel: channel || undefined,
                per_page: 50,
            });

            // Laravel pagination response
            const items: Conversation[] =
                response.data.data?.data ?? [];

            setConversations(items);

            if (selected) {
                const updated = items.find(
                    (item: Conversation) => item.id === selected.id
                );

                if (updated) {
                    setSelected(updated);
                } else {
                    setSelected(null);
                    setMessages([]);
                }
            }
        } catch (err: any) {
            setError(
                err?.response?.data?.message ??
                'Conversations ကို ရယူလို့မရပါ။'
            );
        } finally {
            setLoading(false);
        }
    }, [search, status, channel, selected]);

    // Auto load and search debounce
    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadConversations();
        }, 300);

        return () => window.clearTimeout(timer);
    }, [loadConversations]);

    // Open conversation
    const openConversation = async (conversation: Conversation) => {
        setSelected(conversation);
        setMessages([]);
        setDetailLoading(true);
        setError('');

        try {
            const response = await conversationService.getById(
                conversation.id
            );

            const detail = response.data.data;

            setSelected(detail.conversation);

            const messageItems: ConversationMessage[] =
                detail.messages?.data ?? [];

            setMessages(messageItems);
        } catch (err: any) {
            setError(
                err?.response?.data?.message ??
                'Conversation detail ကို ရယူလို့မရပါ။'
            );
        } finally {
            setDetailLoading(false);
        }
    };

    // Change conversation status
    const changeStatus = async (nextStatus: ConversationStatus) => {
        if (
            !selected ||
            updating ||
            selected.status === nextStatus
        ) {
            return;
        }

        setUpdating(true);
        setError('');

        try {
            const response = await conversationService.updateStatus(
                selected.id,
                nextStatus
            );

            const updatedConversation: Conversation =
                response.data.data;

            setSelected(updatedConversation);

            setConversations((previous) =>
                previous.map((item: Conversation) =>
                    item.id === updatedConversation.id
                        ? {
                            ...item,
                            status: updatedConversation.status,
                        }
                        : item
                )
            );
        } catch (err: any) {
            setError(
                err?.response?.data?.message ??
                'Status ပြောင်းလို့မရပါ။'
            );
        } finally {
            setUpdating(false);
        }
    };

    // Statistics
    const stats = useMemo(() => {
        return {
            total: conversations.length,

            open: conversations.filter(
                (item) => item.status === 'open'
            ).length,

            pending: conversations.filter(
                (item) => item.status === 'pending'
            ).length,

            resolved: conversations.filter(
                (item) => item.status === 'resolved'
            ).length,
        };
    }, [conversations]);

    return (
        <div className="min-h-screen space-y-6 bg-slate-50/70 p-4 md:p-7">

            {/* Header */}
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
                        <MessageCircle size={17} />
                        AI & Customer Support
                    </div>

                    <h1 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
                        Conversations
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage customer conversations across your sales channels.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => void loadConversations()}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'animate-spin' : ''}
                    />
                    Refresh
                </button>
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle size={17} />

                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError('')}
                        className="ml-auto"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                    {
                        label: 'Total Conversations',
                        value: stats.total,
                        icon: MessageSquare,
                        color: 'text-indigo-600',
                        bg: 'bg-indigo-50',
                    },
                    {
                        label: 'Open',
                        value: stats.open,
                        icon: MessageCircle,
                        color: 'text-emerald-600',
                        bg: 'bg-emerald-50',
                    },
                    {
                        label: 'Pending',
                        value: stats.pending,
                        icon: Clock,
                        color: 'text-amber-600',
                        bg: 'bg-amber-50',
                    },
                    {
                        label: 'Resolved',
                        value: stats.resolved,
                        icon: CheckCircle2,
                        color: 'text-slate-600',
                        bg: 'bg-slate-100',
                    },
                ].map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.label}
                            className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <div className={`rounded-xl p-2.5 ${stat.bg}`}>
                                    <Icon size={19} className={stat.color} />
                                </div>

                                <span className="text-2xl font-black text-slate-900">
                                    {stat.value}
                                </span>
                            </div>

                            <p className="mt-3 text-xs font-semibold text-slate-500">
                                {stat.label}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Inbox */}
            <div className="grid min-h-[680px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:grid-cols-[380px_minmax(0,1fr)]">

                {/* Conversation List */}
                <section className="flex min-h-[500px] flex-col border-b border-slate-200 lg:border-b-0 lg:border-r">

                    {/* Search & Filters */}
                    <div className="space-y-3 border-b border-slate-100 p-4">
                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search customer or message..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                            <select
                                value={channel}
                                onChange={(e) =>
                                    setChannel(
                                        e.target.value as ConversationChannel | ''
                                    )
                                }
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
                            >
                                <option value="">All Channels</option>
                                <option value="telegram">Telegram</option>
                                <option value="viber">Viber</option>
                                <option value="website">Website</option>
                            </select>

                            <select
                                value={status}
                                onChange={(e) =>
                                    setStatus(
                                        e.target.value as ConversationStatus | ''
                                    )
                                }
                                className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none"
                            >
                                <option value="">All Status</option>
                                <option value="open">Open</option>
                                <option value="pending">Pending</option>
                                <option value="resolved">Resolved</option>
                            </select>
                        </div>
                    </div>

                    {/* List */}
                    <div className="flex-1 overflow-y-auto">
                        {loading ? (
                            <div className="p-8 text-center text-sm text-slate-400">
                                Loading conversations...
                            </div>
                        ) : conversations.length === 0 ? (
                            <div className="px-6 py-16 text-center">
                                <MessageCircle
                                    size={35}
                                    className="mx-auto text-slate-300"
                                />

                                <p className="mt-3 font-bold text-slate-700">
                                    No conversations found
                                </p>

                                <p className="mt-1 text-xs text-slate-400">
                                    Customer messages will appear here.
                                </p>
                            </div>
                        ) : (
                            conversations.map((item: Conversation) => {
                                const active = selected?.id === item.id;
                                const latest = item.messages?.[0];

                                return (
                                    <button
                                        type="button"
                                        key={item.id}
                                        onClick={() => void openConversation(item)}
                                        className={`w-full border-b border-slate-100 p-4 text-left transition hover:bg-slate-50 ${
                                            active
                                                ? 'bg-indigo-50/70'
                                                : 'bg-white'
                                        }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-black text-white">
                                                {(item.customer_name || 'C')
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-center justify-between gap-2">
                                                    <p className="truncate text-sm font-bold text-slate-900">
                                                        {item.customer_name ||
                                                            item.customer_username ||
                                                            `Customer #${item.id}`}
                                                    </p>

                                                    <span className="shrink-0 text-[10px] text-slate-400">
                                                        {formatDate(item.last_message_at)}
                                                    </span>
                                                </div>

                                                <p className="mt-1 truncate text-xs text-slate-500">
                                                    {latest?.content || 'No message preview'}
                                                </p>

                                                <div className="mt-2 flex items-center gap-2">
                                                    <span className="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-600">
                                                        {channelLabel(
                                                            item.channel_connection?.channel
                                                        )}
                                                    </span>

                                                    <span
                                                        className={`rounded-md border px-2 py-1 text-[10px] font-bold capitalize ${
                                                            statusStyles[item.status]
                                                        }`}
                                                    >
                                                        {item.status}
                                                    </span>

                                                    <span className="ml-auto text-[10px] text-slate-400">
                                                        {item.messages_count ?? 0} messages
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </section>

                {/* Conversation Detail */}
                <section className="flex min-h-[600px] flex-col">
                    {!selected ? (
                        <div className="flex flex-1 flex-col items-center justify-center p-8 text-center">
                            <div className="rounded-3xl bg-indigo-50 p-6">
                                <MessageCircle
                                    size={42}
                                    className="text-indigo-500"
                                />
                            </div>

                            <h2 className="mt-5 text-lg font-black text-slate-800">
                                Select a conversation
                            </h2>

                            <p className="mt-2 max-w-xs text-sm text-slate-400">
                                Choose a customer from the inbox to view their chat history.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* Chat Header */}
                            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 font-black text-indigo-700">
                                        {(selected.customer_name || 'C')
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div>
                                        <h2 className="font-black text-slate-900">
                                            {selected.customer_name ||
                                                selected.customer_username ||
                                                `Customer #${selected.id}`}
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {channelLabel(
                                                selected.channel_connection?.channel
                                            )}
                                            {' · '}
                                            {selected.agent?.name || 'AI Agent'}
                                        </p>
                                    </div>
                                </div>

                                <select
                                    value={selected.status}
                                    disabled={updating}
                                    onChange={(e) =>
                                        void changeStatus(
                                            e.target.value as ConversationStatus
                                        )
                                    }
                                    className={`rounded-lg border px-3 py-2 text-xs font-bold capitalize outline-none disabled:opacity-50 ${
                                        statusStyles[selected.status]
                                    }`}
                                >
                                    <option value="open">Open</option>
                                    <option value="pending">Pending</option>
                                    <option value="resolved">Resolved</option>
                                </select>
                            </div>

                            {/* Customer Info */}
                            <div className="grid grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/70 p-4 md:grid-cols-3">
                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        External ID
                                    </p>

                                    <p className="mt-1 truncate text-xs font-bold text-slate-700">
                                        {selected.external_user_id ||
                                            selected.external_chat_id ||
                                            '—'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Username
                                    </p>

                                    <p className="mt-1 truncate text-xs font-bold text-slate-700">
                                        {selected.customer_username
                                            ? `@${selected.customer_username}`
                                            : '—'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Last Activity
                                    </p>

                                    <p className="mt-1 truncate text-xs font-bold text-slate-700">
                                        {formatDate(selected.last_message_at)}
                                    </p>
                                </div>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50/60 p-4 md:p-6">
                                {detailLoading ? (
                                    <div className="py-12 text-center text-sm text-slate-400">
                                        Loading messages...
                                    </div>
                                ) : messages.length === 0 ? (
                                    <div className="py-12 text-center text-sm text-slate-400">
                                        No messages in this conversation.
                                    </div>
                                ) : (
                                    messages.map((message: ConversationMessage) => {
                                        const isCustomer =
                                            message.direction === 'inbound';

                                        return (
                                            <div
                                                key={message.id}
                                                className={`flex ${
                                                    isCustomer
                                                        ? 'justify-start'
                                                        : 'justify-end'
                                                }`}
                                            >
                                                <div
                                                    className={`flex max-w-[85%] gap-2 ${
                                                        isCustomer
                                                            ? 'flex-row'
                                                            : 'flex-row-reverse'
                                                    }`}
                                                >
                                                    <div
                                                        className={`mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                                                            isCustomer
                                                                ? 'bg-slate-200 text-slate-600'
                                                                : 'bg-indigo-100 text-indigo-700'
                                                        }`}
                                                    >
                                                        {isCustomer ? (
                                                            <User size={15} />
                                                        ) : message.sender_type === 'ai' ? (
                                                            <Bot size={15} />
                                                        ) : (
                                                            <MessageCircle size={15} />
                                                        )}
                                                    </div>

                                                    <div>
                                                        <div
                                                            className={`rounded-2xl px-4 py-3 shadow-sm ${
                                                                isCustomer
                                                                    ? 'rounded-tl-sm border border-slate-200 bg-white text-slate-800'
                                                                    : 'rounded-tr-sm bg-indigo-600 text-white'
                                                            }`}
                                                        >
                                                            <p className="whitespace-pre-wrap break-words text-sm leading-6">
                                                                {message.content ||
                                                                    `[${message.message_type}]`}
                                                            </p>
                                                        </div>

                                                        <div
                                                            className={`mt-1 flex items-center gap-2 text-[10px] text-slate-400 ${
                                                                isCustomer
                                                                    ? 'justify-start'
                                                                    : 'justify-end'
                                                            }`}
                                                        >
                                                            <span>
                                                                {formatDate(message.created_at)}
                                                            </span>

                                                            {!isCustomer && (
                                                                <span className="capitalize">
                                                                    {message.status}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {/* Read-only Notice */}
                            <div className="border-t border-slate-100 bg-white p-4">
                                <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3">
                                    <AlertCircle
                                        size={18}
                                        className="shrink-0 text-amber-600"
                                    />

                                    <p className="text-xs leading-5 text-amber-800">
                                        Admin chat viewing is enabled.
                                        Human reply and AI handover will be added separately.
                                    </p>
                                </div>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </div>
    );
}
