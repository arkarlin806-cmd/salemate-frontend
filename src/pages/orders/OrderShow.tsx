import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import orderService from '../../services/orderService';

interface OrderItem {
    id: number;
    product_name?: string;
    name?: string;
    quantity: number;
    unit_price: number;
    total: number;
    product?: {
        name?: string;
    };
    product_variant?: {
        name?: string;
        product?: {
            name?: string;
        };
    };
}

interface Payment {
    id: number;
    payment_method?: string;
    method?: string;
    amount: number;
    status: string;
    transaction_reference?: string;
}

interface Shipment {
    id: number;
    tracking_number?: string;
    status: string;
    delivery_note?: string;
    delivery_service?: {
        name?: string;
    };
}

interface OrderDetail {
    id: number;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    total: number;
    subtotal?: number;
    delivery_fee?: number;
    discount?: number;
    currency: string;
    status: string;
    payment_status: string;
    created_at: string;
    customer_address?: string;
    township?: string;
    notes?: string;
    items?: OrderItem[];
    payments?: Payment[];
    shipments?: Shipment[];
    invoice?: {
        id?: number;
        invoice_number?: string;
        status?: string;
        total?: number;
    };
}

const money = (amount: number | undefined, currency = 'MMK') =>
    `${Number(amount || 0).toLocaleString()} ${currency}`;

const statusClass = (status: string) => {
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

export default function OrderShow() {
    const { id } = useParams();

    const [order, setOrder] = useState<OrderDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [error, setError] = useState('');

    const loadOrder = useCallback(async () => {
        if (!id) return;

        try {
            setLoading(true);
            setError('');

            const response = await orderService.getById(Number(id));
            setOrder(response.data?.data ?? null);
        } catch (err: any) {
            setError(
                err.response?.data?.message || 'Unable to load order details.'
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadOrder();
    }, [loadOrder]);

    const handleConfirm = async () => {
        if (!order) return;

        const accepted = window.confirm(
            'Have you checked the order details? Confirm this order?'
        );

        if (!accepted) return;

        try {
            setActionLoading(true);

            await orderService.confirm(order.id);
            await loadOrder();

            window.alert('Order confirmation submitted successfully.');
        } catch (err: any) {
            window.alert(
                err.response?.data?.message || 'Unable to confirm this order.'
            );
        } finally {
            setActionLoading(false);
        }
    };

    const handleCancel = async () => {
        if (!order) return;

        const accepted = window.confirm(
            'Are you sure you want to cancel this order?'
        );

        if (!accepted) return;

        try {
            setActionLoading(true);

            await orderService.cancel(order.id);
            await loadOrder();

            window.alert('Order cancellation submitted successfully.');
        } catch (err: any) {
            window.alert(
                err.response?.data?.message || 'Unable to cancel this order.'
            );
        } finally {
            setActionLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="mx-auto max-w-6xl animate-pulse px-4 py-12">
                <div className="h-8 w-56 rounded bg-slate-200" />
                <div className="mt-6 h-64 rounded-3xl bg-white" />
            </div>
        );
    }

    if (error || !order) {
        return (
            <div className="mx-auto max-w-3xl px-4 py-20 text-center">
                <div className="rounded-3xl border border-slate-200 bg-white p-10">
                    <h2 className="text-xl font-black text-slate-900">
                        Order not found
                    </h2>

                    <p className="mt-2 text-sm text-slate-500">
                        {error || 'The requested order could not be found.'}
                    </p>

                    <Link
                        to="/orders"
                        className="mt-6 inline-flex rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white"
                    >
                        Back to My Orders
                    </Link>
                </div>
            </div>
        );
    }

    const canConfirm = order.status === 'pending_confirmation';
    const canCancel = order.status === 'pending_confirmation';

    return (
        <div className="min-h-[65vh] bg-slate-200 px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl">
                <Link
                    to="/orders"
                    className="text-sm font-bold text-indigo-600 hover:text-indigo-800"
                >
                    ← Back to My Orders
                </Link>

                <div className="mt-5 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-violet-900 p-6 text-white shadow-xl sm:p-9">
                    <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-indigo-200">
                                Order Details
                            </p>

                            <h1 className="mt-2 text-sm font-black sm:text-lg">
                                {order.order_number}
                            </h1>

                            <p className="mt-1 text-sm text-indigo-200">
                                Placed on {new Date(order.created_at).toLocaleString()}
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-bold capitalize">
                                {order.status.replaceAll('_', ' ')}
                            </span>

                            <span className="rounded-full bg-white/15 px-4 py-2 text-xs font-bold capitalize">
                                Payment: {order.payment_status.replaceAll('_', ' ')}
                            </span>
                        </div>
                    </div>

                    <div className="mt-3 border-t border-white/15 pt-4">
                        <p className="text-xs text-indigo-200">Order Total</p>
                        <p className="mt-1 text-xl font-black">
                            {money(order.total, order.currency)}
                        </p>
                    </div>
                </div>

                {canConfirm && (
                    <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 p-5">
                        <h3 className="font-black text-amber-900">
                            Please confirm your order
                        </h3>

                        <p className="mt-1 text-sm text-amber-800">
                            Check your delivery information and order items before confirming.
                        </p>

                        <div className="mt-4 flex flex-wrap gap-3">
                            <button
                                disabled={actionLoading}
                                onClick={handleConfirm}
                                className="rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                                {actionLoading ? 'Processing...' : 'Confirm Order'}
                            </button>

                            <button
                                disabled={actionLoading}
                                onClick={handleCancel}
                                className="rounded-xl border border-red-200 bg-white px-5 py-3 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                            >
                                Cancel Order
                            </button>
                        </div>
                    </div>
                )}

                <div className="mt-7 grid gap-6 lg:grid-cols-3">
                    <div className="space-y-6 lg:col-span-2">
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-black text-slate-900">
                                Order Items
                            </h2>

                            <div className="mt-5 divide-y divide-slate-100">
                                {(order.items || []).map((item) => {
                                    const productName =
                                        item.product_name ||
                                        item.product?.name ||
                                        item.product_variant?.product?.name ||
                                        item.name ||
                                        item.product_variant?.name ||
                                        'Product';

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex items-center justify-between gap-4 py-5"
                                        >
                                            <div className="min-w-0">
                                                <h3 className="truncate font-bold text-slate-800">
                                                    {productName}
                                                </h3>

                                                {item.product_variant?.name && (
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {item.product_variant.name}
                                                    </p>
                                                )}

                                                <p className="mt-1 text-sm text-slate-500">
                                                    {money(item.unit_price, order.currency)} × {item.quantity}
                                                </p>
                                            </div>

                                            <p className="shrink-0 font-black text-slate-900">
                                                {money(item.total, order.currency)}
                                            </p>
                                        </div>
                                    );
                                })}

                                {(!order.items || order.items.length === 0) && (
                                    <p className="py-8 text-center text-sm text-slate-500">
                                        No order items available.
                                    </p>
                                )}
                            </div>

                            <div className="mt-4 space-y-3 border-t border-slate-100 pt-5 text-sm">
                                <div className="flex justify-between text-slate-500">
                                    <span>Subtotal</span>
                                    <span>{money(order.subtotal, order.currency)}</span>
                                </div>

                                <div className="flex justify-between text-slate-500">
                                    <span>Delivery Fee</span>
                                    <span>{money(order.delivery_fee, order.currency)}</span>
                                </div>

                                <div className="flex justify-between text-slate-500">
                                    <span>Discount</span>
                                    <span>{money(order.discount, order.currency)}</span>
                                </div>

                                <div className="flex justify-between border-t border-slate-100 pt-4 text-base font-black text-slate-900">
                                    <span>Total</span>
                                    <span className="text-indigo-700">
                                        {money(order.total, order.currency)}
                                    </span>
                                </div>
                            </div>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-black text-slate-900">
                                Payment Information
                            </h2>

                            <div className="mt-5 space-y-4">
                                {(order.payments || []).map((payment) => (
                                    <div
                                        key={payment.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                                    >
                                        <div>
                                            <p className="font-bold capitalize text-slate-800">
                                                {(payment.payment_method || payment.method || 'Payment').replaceAll('_', ' ')}
                                            </p>

                                            {payment.transaction_reference && (
                                                <p className="mt-1 text-xs text-slate-500">
                                                    Reference: {payment.transaction_reference}
                                                </p>
                                            )}
                                        </div>

                                        <div className="text-right">
                                            <p className="font-black text-slate-900">
                                                {money(payment.amount, order.currency)}
                                            </p>

                                            <span className={`mt-1 inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(payment.status)}`}>
                                                {payment.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}

                                {(!order.payments || order.payments.length === 0) && (
                                    <p className="text-sm text-slate-500">
                                        No payment records available.
                                    </p>
                                )}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-black text-slate-900">
                                Delivery Information
                            </h2>

                            <div className="mt-5 space-y-4">
                                {(order.shipments || []).map((shipment) => (
                                    <div
                                        key={shipment.id}
                                        className="rounded-xl bg-slate-50 p-4"
                                    >
                                        <div className="flex flex-wrap justify-between gap-3">
                                            <div>
                                                <p className="font-bold text-slate-800">
                                                    {shipment.delivery_service?.name || 'Delivery Service'}
                                                </p>

                                                <p className="mt-1 text-sm text-slate-500">
                                                    Tracking: {shipment.tracking_number || 'Not assigned'}
                                                </p>
                                            </div>

                                            <span className={`h-fit rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(shipment.status)}`}>
                                                {shipment.status}
                                            </span>
                                        </div>

                                        {shipment.delivery_note && (
                                            <p className="mt-3 text-sm text-slate-500">
                                                {shipment.delivery_note}
                                            </p>
                                        )}
                                    </div>
                                ))}

                                {(!order.shipments || order.shipments.length === 0) && (
                                    <p className="text-sm text-slate-500">
                                        Delivery information is not available yet.
                                    </p>
                                )}
                            </div>
                        </section>
                    </div>

                    <div className="space-y-6">
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-black text-slate-900">
                                Customer Information
                            </h2>

                            <div className="mt-5 space-y-4 text-sm">
                                <div>
                                    <p className="text-xs text-slate-400">Customer Name</p>
                                    <p className="mt-1 font-bold text-slate-800">
                                        {order.customer_name}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">Phone Number</p>
                                    <p className="mt-1 font-bold text-slate-800">
                                        {order.customer_phone}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">Address</p>
                                    <p className="mt-1 font-bold text-slate-800">
                                        {order.customer_address || 'Not provided'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">Township</p>
                                    <p className="mt-1 font-bold text-slate-800">
                                        {order.township || 'Not provided'}
                                    </p>
                                </div>

                                {order.notes && (
                                    <div>
                                        <p className="text-xs text-slate-400">Order Notes</p>
                                        <p className="mt-1 text-slate-700">{order.notes}</p>
                                    </div>
                                )}
                            </div>
                        </section>

                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-lg font-black text-slate-900">
                                Invoice
                            </h2>

                            {order.invoice ? (
                                <div className="mt-4">
                                    <p className="text-sm text-slate-500">
                                        Invoice Number
                                    </p>

                                    <p className="mt-1 font-bold text-slate-900">
                                        {order.invoice.invoice_number || 'Not assigned'}
                                    </p>

                                    <span className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-bold capitalize ${statusClass(order.invoice.status || '')}`}>
                                        {order.invoice.status || 'Pending'}
                                    </span>

                                    <p className="mt-4 text-lg font-black text-indigo-700">
                                        {money(order.invoice.total, order.currency)}
                                    </p>
                                </div>
                            ) : (
                                <p className="mt-4 text-sm text-slate-500">
                                    Invoice has not been generated yet.
                                </p>
                            )}
                        </section>
                    </div>
                </div>
            </div>
        </div>
    );
}