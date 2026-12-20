
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import orderService from '../../services/orderService';

interface Order {
    id: number;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    total: number;
    currency: string;
    status: string;
    payment_status: string;
    created_at: string;
}

type FilterStatus =
    | 'all'
    | 'pending'
    | 'confirmed'
    | 'processing'
    | 'shipped'
    | 'delivered'
    | 'cancelled';

const filters: { label: string; value: FilterStatus }[] = [
    { label: 'All Orders', value: 'all' },
    { label: 'Pending', value: 'pending' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Processing', value: 'processing' },
    { label: 'Shipped', value: 'shipped' },
    { label: 'Delivered', value: 'delivered' },
    { label: 'Cancelled', value: 'cancelled' },
];

const statusConfig: Record<string, {
    label: string;
    color: string;
    dot: string;
}> = {
    draft: {
        label: 'Draft',
        color: 'bg-slate-100 text-slate-600 ring-slate-200',
        dot: 'bg-slate-400',
    },
    pending: {
        label: 'Pending',
        color: 'bg-amber-50 text-amber-700 ring-amber-200',
        dot: 'bg-amber-500',
    },
    pending_confirmation: {
        label: 'Awaiting Confirmation',
        color: 'bg-amber-50 text-amber-700 ring-amber-200',
        dot: 'bg-amber-500',
    },
    confirmed: {
        label: 'Confirmed',
        color: 'bg-blue-50 text-blue-700 ring-blue-200',
        dot: 'bg-blue-500',
    },
    processing: {
        label: 'Processing',
        color: 'bg-violet-50 text-violet-700 ring-violet-200',
        dot: 'bg-violet-500',
    },
    shipped: {
        label: 'Shipped',
        color: 'bg-cyan-50 text-cyan-700 ring-cyan-200',
        dot: 'bg-cyan-500',
    },
    delivered: {
        label: 'Delivered',
        color: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
        dot: 'bg-emerald-500',
    },
    cancelled: {
        label: 'Cancelled',
        color: 'bg-rose-50 text-rose-700 ring-rose-200',
        dot: 'bg-rose-500',
    },
};

const pendingStatuses = [
    'pending',
    'draft',
    'pending_confirmation',
];

export default function OrderManagement() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<FilterStatus>('all');

    const fetchOrders = useCallback(async (showAlert = false) => {
        try {
            setError('');

            if (orders.length === 0) {
                setLoading(true);
            } else {
                setRefreshing(true);
            }

            const response = await orderService.getAdminAll();
            const payload = response.data as any;

            let rows: unknown[] = [];

            if (Array.isArray(payload)) {
                rows = payload;
            } else if (Array.isArray(payload?.data)) {
                rows = payload.data;
            } else if (Array.isArray(payload?.data?.data)) {
                rows = payload.data.data;
            }

            setOrders(rows as Order[]);

            if (showAlert) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Orders Updated',
                    text: `${rows.length} orders loaded successfully.`,
                    timer: 1600,
                    showConfirmButton: false,
                });
            }
        } catch (err: any) {
            console.error('Orders loading error:', err);
            console.error('API response:', err?.response?.data);

            const message =
                err?.response?.data?.message ||
                'Orders များကို ရယူ၍မရပါ။ Login နှင့် API ကို စစ်ဆေးပါ။';

            setError(message);

            await Swal.fire({
                icon: 'error',
                title: 'Unable to Load Orders',
                text: message,
                confirmButtonColor: '#4f46e5',
            });
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [orders.length]);

    useEffect(() => {
        void fetchOrders();
    }, [fetchOrders]);

    const stats = useMemo(() => ({
        total: orders.length,
        pending: orders.filter(o => pendingStatuses.includes(o.status)).length,
        confirmed: orders.filter(o => o.status === 'confirmed').length,
        processing: orders.filter(o =>
            ['processing', 'shipped'].includes(o.status)
        ).length,
        delivered: orders.filter(o => o.status === 'delivered').length,
        cancelled: orders.filter(o => o.status === 'cancelled').length,
    }), [orders]);

    const filteredOrders = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        return orders.filter(order => {
            const matchesSearch =
                (order.order_number || '').toLowerCase().includes(keyword) ||
                (order.customer_name || '').toLowerCase().includes(keyword) ||
                (order.customer_phone || '').toLowerCase().includes(keyword);

            let matchesFilter = filter === 'all';

            if (filter === 'pending') {
                matchesFilter = pendingStatuses.includes(order.status);
            } else if (filter !== 'all') {
                matchesFilter = order.status === filter;
            }

            return matchesSearch && matchesFilter;
        });
    }, [orders, search, filter]);

    const formatMoney = (amount: number, currency = 'MMK') => {
        return `${new Intl.NumberFormat('en-US').format(Number(amount || 0))} ${currency}`;
    };

    const formatDate = (date: string) => {
        if (!date) return '-';

        return new Date(date).toLocaleString('en-GB', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatus = (status: string) => {
        return statusConfig[status] || {
            label: status.replaceAll('_', ' '),
            color: 'bg-slate-100 text-slate-600 ring-slate-200',
            dot: 'bg-slate-400',
        };
    };

    const getPaymentStyle = (status: string) => {
        switch (status?.toLowerCase()) {
            case 'paid':
                return 'bg-emerald-50 text-emerald-700';
            case 'pending':
                return 'bg-amber-50 text-amber-700';
            case 'failed':
            case 'refunded':
                return 'bg-rose-50 text-rose-700';
            default:
                return 'bg-slate-100 text-slate-600';
        }
    };

    const statCards = [
        {
            label: 'Total Orders',
            value: stats.total,
            icon: '📦',
            color: 'from-indigo-500 to-blue-600',
            shadow: 'shadow-indigo-100',
        },
        {
            label: 'Pending Orders',
            value: stats.pending,
            icon: '⏳',
            color: 'from-amber-400 to-orange-500',
            shadow: 'shadow-amber-100',
        },
        {
            label: 'Confirmed Orders',
            value: stats.confirmed,
            icon: '✓',
            color: 'from-emerald-400 to-green-600',
            shadow: 'shadow-emerald-100',
        },
        {
            label: 'Processing / Shipped',
            value: stats.processing,
            icon: '🚚',
            color: 'from-violet-500 to-purple-600',
            shadow: 'shadow-violet-100',
        },
    ];

    return (
        <div className="space-y-7">

            {/* Page Header */}
            <section className="flex flex-col justify-between gap-5 xl:flex-row xl:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2">
                        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-600">
                            Sales Management
                        </span>
                    </div>

                    <h1 className="text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
                        Order Management
                    </h1>

                    <p className="mt-2 text-sm text-slate-500">
                        Manage, monitor and track all customer orders.
                    </p>
                </div>

                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        onClick={() => void fetchOrders(true)}
                        disabled={loading || refreshing}
                        className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-indigo-200 hover:text-indigo-600 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <span className={refreshing ? 'animate-spin' : ''}>↻</span>
                        {refreshing ? 'Refreshing...' : 'Refresh'}
                    </button>

                    <Link
                        to="/admin/products/create"
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl"
                    >
                        + Add Product
                    </Link>
                </div>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
                {statCards.map((item, index) => (
                    <div
                        key={item.label}
                        style={{ animationDelay: `${index * 90}ms` }}
                        className="group animate-[fadeInUp_0.5s_ease-out_both] rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-semibold text-slate-500">
                                    {item.label}
                                </p>

                                <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900">
                                    {loading ? (
                                        <span className="inline-block h-9 w-16 animate-pulse rounded-lg bg-slate-100" />
                                    ) : (
                                        item.value.toLocaleString()
                                    )}
                                </h2>
                            </div>

                            <div className={`flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${item.color} text-2xl text-white shadow-lg ${item.shadow} transition duration-300 group-hover:rotate-6 group-hover:scale-110`}>
                                {item.icon}
                            </div>
                        </div>

                        <div className="mt-5 h-1 overflow-hidden rounded-full bg-slate-100">
                            <div className={`h-full w-2/3 rounded-full bg-gradient-to-r ${item.color}`} />
                        </div>
                    </div>
                ))}
            </section>

            {/* Secondary Stats */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="flex items-center justify-between rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                            Delivered
                        </p>
                        <p className="mt-2 text-2xl font-black text-emerald-800">
                            {loading ? '—' : stats.delivered}
                        </p>
                    </div>
                    <span className="text-3xl">✅</span>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-rose-100 bg-rose-50/70 p-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                            Cancelled
                        </p>
                        <p className="mt-2 text-2xl font-black text-rose-800">
                            {loading ? '—' : stats.cancelled}
                        </p>
                    </div>
                    <span className="text-3xl">✕</span>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-indigo-100 bg-indigo-50/70 p-5">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                            Showing Results
                        </p>
                        <p className="mt-2 text-2xl font-black text-indigo-800">
                            {loading ? '—' : filteredOrders.length}
                        </p>
                    </div>
                    <span className="text-3xl">📊</span>
                </div>
            </section>

            {/* Order Management Panel */}
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

                {/* Panel Header */}
                <div className="border-b border-slate-100 p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
                        <div>
                            <h2 className="text-xl font-black text-slate-900">
                                All Orders
                            </h2>
                            <p className="mt-1 text-sm text-slate-400">
                                Search and manage your customer transactions.
                            </p>
                        </div>

                        <div className="relative w-full xl:max-w-sm">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                                ⌕
                            </span>

                            <input
                                type="search"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search order, customer, phone..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition duration-200 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                            />
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
                        {filters.map(item => {
                            const active = filter === item.value;

                            return (
                                <button
                                    key={item.value}
                                    type="button"
                                    onClick={() => setFilter(item.value)}
                                    className={`shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold transition duration-200 ${
                                        active
                                            ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                                            : 'bg-slate-100 text-slate-500 hover:bg-indigo-50 hover:text-indigo-700'
                                    }`}
                                >
                                    {item.label}
                                    {active && (
                                        <span className="ml-2 rounded-md bg-white/20 px-1.5 py-0.5">
                                            {filteredOrders.length}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Error */}
                {error && (
                    <div className="m-5 flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between">
                        <div className="flex items-start gap-3">
                            <span className="text-xl">⚠️</span>
                            <div>
                                <p className="font-bold text-rose-800">
                                    Failed to load orders
                                </p>
                                <p className="mt-1 text-sm text-rose-600">
                                    {error}
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() => void fetchOrders()}
                            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700"
                        >
                            Try Again
                        </button>
                    </div>
                )}

                {/* Loading */}
                {loading ? (
                    <div className="space-y-4 p-6">
                        {[1, 2, 3, 4].map(item => (
                            <div
                                key={item}
                                className="flex animate-pulse items-center gap-4"
                            >
                                <div className="h-11 w-11 rounded-xl bg-slate-100" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 w-1/3 rounded bg-slate-100" />
                                    <div className="h-3 w-1/2 rounded bg-slate-100" />
                                </div>
                                <div className="h-7 w-20 rounded-full bg-slate-100" />
                            </div>
                        ))}
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="px-6 py-20 text-center">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-4xl">
                            📦
                        </div>

                        <h3 className="mt-5 text-lg font-black text-slate-800">
                            No Orders Found
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
                            {search
                                ? 'No matching orders. Try a different keyword.'
                                : 'There are no orders matching this filter yet.'}
                        </p>

                        {(search || filter !== 'all') && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch('');
                                    setFilter('all');
                                }}
                                className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="w-full min-w-[950px] text-left">
                                <thead className="bg-slate-50/80">
                                    <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                        <th className="px-6 py-4">Order Details</th>
                                        <th className="px-6 py-4">Customer</th>
                                        <th className="px-6 py-4">Amount</th>
                                        <th className="px-6 py-4">Payment</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4">Date</th>
                                        <th className="px-6 py-4 text-right">Action</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {filteredOrders.map((order, index) => {
                                        const status = getStatus(order.status);

                                        return (
                                            <tr
                                                key={order.id}
                                                style={{ animationDelay: `${index * 35}ms` }}
                                                className="animate-[fadeInUp_0.35s_ease-out_both] transition duration-200 hover:bg-indigo-50/40"
                                            >
                                                <td className="px-6 py-5">
                                                    <Link
                                                        to={`/admin/orders/${order.id}`}
                                                        className="font-extrabold text-indigo-600 transition hover:text-indigo-800"
                                                    >
                                                        {order.order_number}
                                                    </Link>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        ID: #{order.id}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <p className="font-bold text-slate-800">
                                                        {order.customer_name || 'Unknown'}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-400">
                                                        {order.customer_phone || '-'}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <p className="font-extrabold text-slate-900">
                                                        {formatMoney(order.total, order.currency)}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <span className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize ${getPaymentStyle(order.payment_status)}`}>
                                                        {(order.payment_status || 'unpaid').replaceAll('_', ' ')}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold ring-1 ring-inset ${status.color}`}>
                                                        <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                                                        {status.label}
                                                    </span>
                                                </td>

                                                <td className="px-6 py-5 text-xs font-medium text-slate-500">
                                                    {formatDate(order.created_at)}
                                                </td>

                                                <td className="px-6 py-5 text-right">
                                                    <Link
                                                        to={`/admin/orders/${order.id}`}
                                                        className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-600 hover:text-white"
                                                    >
                                                        View Details →
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile / Tablet Cards */}
                        <div className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:hidden">
                            {filteredOrders.map(order => {
                                const status = getStatus(order.status);

                                return (
                                    <div
                                        key={order.id}
                                        className="rounded-2xl border border-slate-200 bg-white p-4 transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <Link
                                                    to={`/admin/orders/${order.id}`}
                                                    className="font-extrabold text-indigo-600"
                                                >
                                                    {order.order_number}
                                                </Link>
                                                <p className="mt-1 text-xs text-slate-400">
                                                    #{order.id}
                                                </p>
                                            </div>

                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${status.color}`}>
                                                <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                                                {status.label}
                                            </span>
                                        </div>

                                        <div className="my-4 border-t border-dashed border-slate-200" />

                                        <p className="font-bold text-slate-800">
                                            {order.customer_name || 'Unknown'}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-400">
                                            {order.customer_phone || '-'}
                                        </p>

                                        <div className="mt-4 flex items-end justify-between">
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                    Total Amount
                                                </p>
                                                <p className="mt-1 font-black text-slate-900">
                                                    {formatMoney(order.total, order.currency)}
                                                </p>
                                            </div>

                                            <Link
                                                to={`/admin/orders/${order.id}`}
                                                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-700"
                                            >
                                                Details →
                                            </Link>
                                        </div>

                                        <p className="mt-3 text-[11px] text-slate-400">
                                            {formatDate(order.created_at)}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}

                {/* Footer */}
                <div className="flex flex-col justify-between gap-2 border-t border-slate-100 bg-slate-50/60 px-5 py-4 text-xs text-slate-500 sm:flex-row sm:items-center">
                    <p>
                        Showing <strong className="text-slate-800">{filteredOrders.length}</strong> of{' '}
                        <strong className="text-slate-800">{orders.length}</strong> orders
                    </p>

                    <p className="font-medium">
                        Last updated: {orders.length > 0 ? 'Data loaded' : 'No data'}
                    </p>
                </div>
            </section>
        </div>
    );
}
