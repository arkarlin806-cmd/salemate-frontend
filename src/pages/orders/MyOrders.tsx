import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import orderService, { type Order } from '../../services/orderService';

const money = (amount: number, currency = 'MMK') =>
    `${Number(amount || 0).toLocaleString()} ${currency}`;

const statusStyle = (status: string) => {
    switch (status) {
        case 'delivered':
        case 'paid':
            return 'bg-emerald-50 text-emerald-700';

        case 'cancelled':
        case 'failed':
            return 'bg-red-50 text-red-700';

        case 'shipped':
        case 'processing':
            return 'bg-blue-50 text-blue-700';

        case 'pending_confirmation':
        case 'pending':
            return 'bg-amber-50 text-amber-700';

        default:
            return 'bg-slate-100 text-slate-600';
    }
};

export default function MyOrders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const loadOrders = async () => {
        try {
            setLoading(true);
            setError('');
    
            const response = await orderService.getAll();
    
            // Laravel pagination response
            const result = response.data?.data?.data;
    
            setOrders(Array.isArray(result) ? result : []);
    
        } catch (err: any) {
            console.error('Load Orders Error:', err.response?.data || err);
    
            setError(
                err.response?.data?.message || 'Unable to load your orders.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadOrders();
    }, []);

    return (
        <div className="min-h-[65vh] bg-slate-200 px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        

                        <h1 className="mt-2 text-2xl font-black text-slate-900">
                            My Orders
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Track and manage your purchases.
                        </p>
                    </div>

                    <Link
                        to="/products"
                        className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700"
                    >
                        Continue Shopping
                    </Link>
                </div>

                {loading ? (
                    <div className="grid gap-4">
                        {[1, 2, 3].map((item) => (
                            <div
                                key={item}
                                className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
                        <p className="font-semibold text-red-600">{error}</p>

                        <button
                            onClick={loadOrders}
                            className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white"
                        >
                            Try Again
                        </button>
                    </div>
                ) : orders.length === 0 ? (
                    <div className="rounded-3xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-3xl">
                            🛍️
                        </div>

                        <h2 className="mt-5 text-xl font-black text-slate-900">
                            No orders yet
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Your orders will appear here after checkout.
                        </p>

                        <Link
                            to="/products"
                            className="mt-6 inline-flex rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white"
                        >
                            Explore Products
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order) => (
                            <div
                                key={order.id}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg sm:p-6"
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                            Order Number
                                        </p>

                                        <h2 className="mt-1 text-sm font-black text-slate-900">
                                            {order.order_number}
                                        </h2>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {new Date(order.created_at).toLocaleString()}
                                        </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2">
                                        <span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusStyle(order.status)}`}>
                                            {order.status.replaceAll('_', ' ')}
                                        </span>

                                        <span className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusStyle(order.payment_status)}`}>
                                            Payment: {order.payment_status.replaceAll('_', ' ')}
                                        </span>
                                    </div>
                                </div>

                                <div className="my-3 border-t border-slate-100" />

                                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                                    <div className="grid grid-cols-2 gap-8">
                                        <div>
                                            <p className="text-xs text-slate-400">Customer</p>
                                            <p className="mt-1 text-sm font-bold text-slate-700">
                                                {order.customer_name}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-400">Total Amount</p>
                                            <p className="mt-1 text-base font-black text-indigo-700">
                                                {money(order.total, order.currency)}
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        to={`/orders/${order.id}`}
                                        className="inline-flex items-center justify-center rounded-xl border border-indigo-200 px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-600 hover:text-white"
                                    >
                                        View Order Details →
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}