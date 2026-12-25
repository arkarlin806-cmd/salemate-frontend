
import {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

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
    Send,
    Pause,
    Play,
    Loader2,
} from 'lucide-react';

import {
    conversationService,
    type Conversation,
    type ConversationMessage,
    type ConversationStatus,
    type ConversationChannel,
} from '../../services/conversationService';

// ==========================================
// STATUS STYLES
// ==========================================

const statusStyles: Record<ConversationStatus, string> = {
    open: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    resolved: 'bg-slate-100 text-slate-600 border-slate-200',
};

// ==========================================
// HELPERS
// ==========================================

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

const createIdempotencyKey = (): string => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
        return `human-reply-${crypto.randomUUID()}`;
    }

    return `human-reply-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2)}`;
};

// ==========================================
// MAIN COMPONENT
// ==========================================

export default function ConversationManagement() {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selected, setSelected] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<ConversationMessage[]>([]);

    const [search, setSearch] = useState('');

    const [status, setStatus] = useState<ConversationStatus | ''>('');
    const [channel, setChannel] = useState<ConversationChannel | ''>('');

    const [loading, setLoading] = useState(true);
    const [detailLoading, setDetailLoading] = useState(false);
    const [updating, setUpdating] = useState(false);

    const [handoverLoading, setHandoverLoading] = useState(false);
    const [replyLoading, setReplyLoading] = useState(false);

    const [replyText, setReplyText] = useState('');

    const [pendingIdempotencyKey, setPendingIdempotencyKey] =
        useState<string | null>(null);

    const [error, setError] = useState('');

    const [replyNotice, setReplyNotice] = useState<{
        type: 'success' | 'error';
        message: string;
    } | null>(null);

    // ==========================================
    // REFS
    // ==========================================

    const selectedIdRef = useRef<number | null>(null);

    const messagesContainerRef = useRef<HTMLDivElement | null>(null);

    const autoScrollRef = useRef(true);

    const listFetchInFlightRef = useRef(false);

    const detailFetchInFlightRef = useRef(false);

    const detailRequestIdRef = useRef(0);

    // ==========================================
    // SYNC SELECTED CONVERSATION
    // ==========================================

    useEffect(() => {
        selectedIdRef.current = selected?.id ?? null;
    }, [selected?.id]);

    // ==========================================
    // LOAD CONVERSATIONS
    // ==========================================

    const loadConversations = useCallback(
        async (background = false) => {
            if (listFetchInFlightRef.current) {
                return;
            }

            listFetchInFlightRef.current = true;

            if (!background) {
                setLoading(true);
                setError('');
            }

            try {
                const response = await conversationService.getAll({
                    search: search || undefined,
                    status: status || undefined,
                    channel: channel || undefined,
                    per_page: 50,
                });

                const items: Conversation[] =
                    response.data.data?.data ?? [];

                setConversations(items);

                const currentSelectedId = selectedIdRef.current;

                if (currentSelectedId !== null) {
                    const updated = items.find(
                        (item) => item.id === currentSelectedId
                    );

                    if (updated) {
                        setSelected((previous) =>
                            previous?.id === updated.id
                                ? { ...previous, ...updated }
                                : previous
                        );
                    }
                }
            } catch (err: any) {
                if (!background) {
                    setError(
                        err?.response?.data?.message ??
                        'Conversations ကို ရယူလို့မရပါ။'
                    );
                }
            } finally {
                listFetchInFlightRef.current = false;

                if (!background) {
                    setLoading(false);
                }
            }
        },
        [search, status, channel]
    );

    // Initial load and filters
    useEffect(() => {
        const timer = window.setTimeout(() => {
            void loadConversations(false);
        }, 300);

        return () => window.clearTimeout(timer);
    }, [loadConversations]);

    // Background conversation list refresh
    useEffect(() => {
        const timer = window.setInterval(() => {
            if (document.visibilityState === 'visible') {
                void loadConversations(true);
            }
        }, 5000);

        return () => window.clearInterval(timer);
    }, [loadConversations]);

    // ==========================================
    // OPEN CONVERSATION
    // ==========================================

    const openConversation = async (conversation: Conversation) => {
        const requestId = ++detailRequestIdRef.current;

        selectedIdRef.current = conversation.id;

        setSelected(conversation);
        setMessages([]);

        autoScrollRef.current = true;

        setDetailLoading(true);
        setError('');
        setReplyNotice(null);
        setReplyText('');
        setPendingIdempotencyKey(null);

        detailFetchInFlightRef.current = true;

        try {
            const response = await conversationService.getById(
                conversation.id
            );

            if (
                selectedIdRef.current !== conversation.id ||
                detailRequestIdRef.current !== requestId
            ) {
                return;
            }

            const detail = response.data.data;

            setSelected(detail.conversation);

            const sortedMessages = [
                ...(detail.messages?.data ?? []),
            ].sort((a, b) => a.id - b.id);

            setMessages(sortedMessages);
        } catch (err: any) {
            if (
                selectedIdRef.current === conversation.id &&
                detailRequestIdRef.current === requestId
            ) {
                setError(
                    err?.response?.data?.message ??
                    'Conversation detail ကို ရယူလို့မရပါ။'
                );
            }
        } finally {
            if (detailRequestIdRef.current === requestId) {
                detailFetchInFlightRef.current = false;
                setDetailLoading(false);
            }
        }
    };

    // ==========================================
    // REFRESH SELECTED CONVERSATION
    // ==========================================

    const refreshSelectedConversation = async (id: number) => {
        const response = await conversationService.getById(id);

        if (selectedIdRef.current !== id) {
            return;
        }

        const detail = response.data.data;

        setSelected((previous) =>
            previous?.id === id
                ? {
                    ...previous,
                    ...detail.conversation,
                }
                : previous
        );

        const nextMessages: ConversationMessage[] = [
            ...(detail.messages?.data ?? []),
        ].sort((a, b) => a.id - b.id);

        setMessages((previous) => {
            const unchanged =
                previous.length === nextMessages.length &&
                previous.every((message, index) => {
                    const next = nextMessages[index];

                    return (
                        message.id === next.id &&
                        message.content === next.content &&
                        message.status === next.status &&
                        message.created_at === next.created_at
                    );
                });

            return unchanged ? previous : nextMessages;
        });
    };

    // ==========================================
    // AUTO REFRESH CHAT DETAIL
    // ==========================================

    useEffect(() => {
        const conversationId = selected?.id;

        if (!conversationId) return;

        let active = true;

        const refreshDetail = async () => {
            if (
                !active ||
                document.visibilityState !== 'visible' ||
                detailFetchInFlightRef.current
            ) {
                return;
            }

            detailFetchInFlightRef.current = true;

            try {
                await refreshSelectedConversation(conversationId);
            } catch (err) {
                console.error(
                    'Conversation auto-refresh failed:',
                    err
                );
            } finally {
                detailFetchInFlightRef.current = false;
            }
        };

        const timer = window.setInterval(() => {
            void refreshDetail();
        }, 3000);

        return () => {
            active = false;
            window.clearInterval(timer);
        };
    }, [selected?.id]);

    // ==========================================
    // AUTO SCROLL TO BOTTOM
    // ==========================================

    useEffect(() => {
        const container = messagesContainerRef.current;

        if (!container || !autoScrollRef.current) {
            return;
        }

        container.scrollTo({
            top: container.scrollHeight,
            behavior: 'smooth',
        });
    }, [messages]);

    // ==========================================
    // CHANGE CONVERSATION STATUS
    // ==========================================

    const changeStatus = async (
        nextStatus: ConversationStatus
    ) => {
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

            const updatedConversation = response.data.data;

            setSelected((previous) =>
                previous?.id === updatedConversation.id
                    ? { ...previous, ...updatedConversation }
                    : previous
            );

            setConversations((previous) =>
                previous.map((item) =>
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

    // ==========================================
    // PAUSE / RESUME AI
    // ==========================================

    const toggleAiHandover = async () => {
        if (!selected || handoverLoading) return;

        const conversationId = selected.id;

        const wasPaused = Boolean(selected.ai_paused_at);

        setHandoverLoading(true);
        setError('');
        setReplyNotice(null);

        try {
            if (wasPaused) {
                await conversationService.resumeAi(conversationId);
            } else {
                await conversationService.pauseAi(
                    conversationId,
                    'Admin manually paused AI.'
                );
            }

            await refreshSelectedConversation(conversationId);

            setReplyNotice({
                type: 'success',
                message: wasPaused
                    ? 'AI has been resumed successfully.'
                    : 'AI has been paused. You can reply manually.',
            });

            await loadConversations(true);
        } catch (err: any) {
            setReplyNotice({
                type: 'error',
                message:
                    err?.response?.data?.message ??
                    'AI handover status ပြောင်းလို့မရပါ။',
            });
        } finally {
            setHandoverLoading(false);
        }
    };

    // ==========================================
    // HUMAN REPLY
    // ==========================================

    const sendHumanReply = async () => {
        if (!selected || replyLoading) return;

        const message = replyText.trim();

        if (!message) {
            setReplyNotice({
                type: 'error',
                message: 'Message ရေးပေးပါ။',
            });
            return;
        }

        if (message.length > 4096) {
            setReplyNotice({
                type: 'error',
                message: 'Message သည် 4096 characters ထက် မကျော်ရပါ။',
            });
            return;
        }

        const conversationId = selected.id;

        const idempotencyKey =
            pendingIdempotencyKey ?? createIdempotencyKey();

        setPendingIdempotencyKey(idempotencyKey);
        setReplyLoading(true);
        setReplyNotice(null);

        try {
            const response = await conversationService.reply(
                conversationId,
                {
                    message,
                    idempotency_key: idempotencyKey,
                }
            );

            setReplyNotice({
                type: 'success',
                message:
                    response.data.message ??
                    'Reply ကို Queue ထဲသို့ ထည့်ပြီးပါပြီ။',
            });

            setReplyText('');
            setPendingIdempotencyKey(null);

            await refreshSelectedConversation(conversationId);

            await loadConversations(true);
        } catch (err: any) {
            setReplyNotice({
                type: 'error',
                message:
                    err?.response?.data?.message ??
                    'Reply request မအောင်မြင်ပါ။ ထပ်ကြိုးစားနိုင်ပါတယ်။',
            });
        } finally {
            setReplyLoading(false);
        }
    };

    // ==========================================
    // STATISTICS
    // ==========================================

    const stats = useMemo(() => ({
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
    }), [conversations]);

    // ==========================================
    // UI
    // ==========================================

    return (
        <div className="flex min-h-screen flex-col gap-5 overflow-x-hidden bg-slate-50/70 p-4 md:gap-6 md:p-7">

            {/* HEADER */}
            <div className="flex shrink-0 flex-col justify-between gap-4 md:flex-row md:items-center">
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
                    onClick={() => void loadConversations(true)}
                    disabled={loading}
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
                >
                    <RefreshCw
                        size={16}
                        className={loading ? 'animate-spin' : ''}
                    />
                    Refresh
                </button>
            </div>

            {/* ERROR */}
            {error && (
                <div className="flex shrink-0 items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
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

            {/* STATISTICS */}
            <div className="grid shrink-0 grid-cols-2 gap-3 lg:grid-cols-4">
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
                                    <Icon
                                        size={19}
                                        className={stat.color}
                                    />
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

            {/* ================================== */}
            {/* INBOX */}
            {/* ================================== */}

            <div className="grid min-h-[680px] flex-1 grid-rows-[minmax(220px,0.8fr)_minmax(420px,1.2fr)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:min-h-[820px] lg:grid-cols-[380px_minmax(0,1fr)] lg:grid-rows-1">

                {/* ================================== */}
                {/* LEFT: CONVERSATION LIST */}
                {/* ================================== */}

                <section className="flex min-h-0 flex-col overflow-hidden border-b border-slate-200 lg:border-b-0 lg:border-r">

                    {/* SEARCH & FILTERS */}
                    <div className="shrink-0 space-y-3 border-b border-slate-100 p-4">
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

                    {/* SCROLLABLE CONVERSATION LIST */}
                    <div
                        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain"
                        style={{
                            scrollbarWidth: 'thin',
                            scrollbarColor: '#94a3b8 transparent',
                        }}
                    >
                        {loading && conversations.length === 0 ? (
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
                            conversations.map((item) => {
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

                                                    {item.ai_paused_at && (
                                                        <span className="rounded-md bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">
                                                            AI Paused
                                                        </span>
                                                    )}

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

                {/* ================================== */}
                {/* RIGHT: CHAT DETAIL */}
                {/* ================================== */}

                <section className="flex min-h-0 h-full flex-col overflow-hidden">

                    {!selected ? (
                        <div className="flex min-h-0 flex-1 flex-col items-center justify-center p-8 text-center">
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
                            {/* CHAT HEADER */}
                            <div className="flex shrink-0 flex-col justify-between gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-black text-indigo-700">
                                        {(selected.customer_name || 'C')
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div className="min-w-0">
                                        <h2 className="truncate font-black text-slate-900">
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

                                <div className="flex shrink-0 flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => void toggleAiHandover()}
                                        disabled={handoverLoading}
                                        className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                                            selected.ai_paused_at
                                                ? 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                : 'border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100'
                                        }`}
                                    >
                                        {handoverLoading ? (
                                            <Loader2
                                                size={15}
                                                className="animate-spin"
                                            />
                                        ) : selected.ai_paused_at ? (
                                            <Play size={15} />
                                        ) : (
                                            <Pause size={15} />
                                        )}

                                        {selected.ai_paused_at
                                            ? 'Resume AI'
                                            : 'Pause AI'}
                                    </button>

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
                            </div>

                            {/* CUSTOMER INFO */}
                            <div className="grid shrink-0 grid-cols-2 gap-3 border-b border-slate-100 bg-slate-50/70 p-4 md:grid-cols-3">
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

                            {/* MESSAGES - INDEPENDENT SCROLL */}
                            <div
                                ref={messagesContainerRef}
                                onScroll={(event) => {
                                    const element = event.currentTarget;

                                    const distanceFromBottom =
                                        element.scrollHeight -
                                        element.scrollTop -
                                        element.clientHeight;

                                    autoScrollRef.current =
                                        distanceFromBottom < 120;
                                }}
                                className="min-h-0 flex-1 space-y-5 overflow-x-hidden overflow-y-auto overscroll-contain bg-slate-50/60 p-4 md:p-6"
                                style={{
                                    scrollbarWidth: 'thin',
                                    scrollbarColor: '#94a3b8 transparent',
                                }}
                            >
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

                                                    <div className="min-w-0">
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

                            {/* HUMAN HANDOVER & REPLY COMPOSER */}
                            <div className="shrink-0 space-y-3 border-t border-slate-100 bg-white p-4">

                                {replyNotice && (
                                    <div
                                        className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
                                            replyNotice.type === 'success'
                                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                                : 'border-red-200 bg-red-50 text-red-700'
                                        }`}
                                    >
                                        {replyNotice.type === 'success' ? (
                                            <CheckCircle2 size={16} />
                                        ) : (
                                            <AlertCircle size={16} />
                                        )}

                                        <span>{replyNotice.message}</span>

                                        <button
                                            type="button"
                                            onClick={() => setReplyNotice(null)}
                                            className="ml-auto"
                                        >
                                            <X size={15} />
                                        </button>
                                    </div>
                                )}

                                <div
                                    className={`flex items-center gap-2 rounded-xl p-3 ${
                                        selected.ai_paused_at
                                            ? 'border border-amber-200 bg-amber-50'
                                            : 'border border-emerald-200 bg-emerald-50'
                                    }`}
                                >
                                    <Bot
                                        size={18}
                                        className={
                                            selected.ai_paused_at
                                                ? 'text-amber-600'
                                                : 'text-emerald-600'
                                        }
                                    />

                                    <div className="min-w-0 flex-1">
                                        <p
                                            className={`text-xs font-bold ${
                                                selected.ai_paused_at
                                                    ? 'text-amber-800'
                                                    : 'text-emerald-800'
                                            }`}
                                        >
                                            {selected.ai_paused_at
                                                ? 'Human handover active'
                                                : 'AI is active'}
                                        </p>

                                        <p className="mt-0.5 text-[11px] text-slate-500">
                                            {selected.ai_paused_at
                                                ? 'AI replies are paused for this conversation.'
                                                : 'Sending a human reply will automatically pause AI.'}
                                        </p>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <textarea
                                        value={replyText}
                                        onChange={(e) => {
                                            setReplyText(e.target.value);
                                            setPendingIdempotencyKey(null);
                                        }}
                                        placeholder="Write a reply to your customer..."
                                        rows={3}
                                        maxLength={4096}
                                        disabled={replyLoading}
                                        className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white disabled:opacity-60"
                                    />

                                    <div className="flex items-center justify-between gap-3">
                                        <span className="text-[11px] text-slate-400">
                                            {replyText.length}/4096 characters
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() => void sendHumanReply()}
                                            disabled={
                                                replyLoading ||
                                                !replyText.trim()
                                            }
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {replyLoading ? (
                                                <>
                                                    <Loader2
                                                        size={15}
                                                        className="animate-spin"
                                                    />
                                                    Sending...
                                                </>
                                            ) : (
                                                <>
                                                    <Send size={15} />
                                                    Send Reply
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </section>
            </div>
        </div>
    );
}
