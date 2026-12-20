
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import orderService from '../../services/orderService';

// ===============================
// Types
// ===============================

interface OrderItem {
    id: number;
    product_name: string;
    sku?: string;
    variant_name?: string;
    quantity: number;
    unit_price: number;
    discount_amount: number;
    line_total: number;
}

interface Payment {
    id: number;
    method: string;
    provider?: string;
    amount: number;
    status: string;
    transaction_reference?: string;
    failure_reason?: string;
}

interface Shipment {
    id: number;
    tracking_number?: string;
    status: string;
    shipping_fee: number;
    delivery_note?: string;
    shipped_at?: string;
    delivered_at?: string;
}

interface Order {
    id: number;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    customer_email?: string;

    address_line?: string;
    city?: string;
    township?: string;
    region?: string;
    notes?: string;

    subtotal: number;
    discount: number;
    delivery_fee: number;
    tax: number;
    total: number;

    currency: string;
    status: string;
    payment_status: string;
    channel: string;
    created_at: string;

    items: OrderItem[];
    payments: Payment[];
    shipments: Shipment[];

    invoice?: {
        invoice_number: string;
        status: string;
    };
}

// ===============================
// Component
// ===============================

export default function OrderDetails() {
    const { id } = useParams<{ id: string }>();

    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState(false);
    const [customerConfirmed, setCustomerConfirmed] = useState(false);
    const [error, setError] = useState('');

    // ===============================
    // Helpers
    // ===============================

    const formatMoney = (amount: number) => {
        return `${new Intl.NumberFormat('en-US').format(
            Number(amount || 0)
        )} MMK`;
    };

    const formatDate = (date?: string) => {
        if (!date) return '-';

        return new Date(date).toLocaleString('en-GB', {
            year: 'numeric',
            month: 'short',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const statusClass = (status: string) => {
        switch (status) {
            case 'confirmed':
            case 'paid':
            case 'delivered':
                return 'bg-green-100 text-green-700';

            case 'cancelled':
            case 'failed':
            case 'returned':
                return 'bg-red-100 text-red-700';

            case 'pending':
            case 'pending_confirmation':
            case 'draft':
            case 'processing':
            case 'picked_up':
            case 'in_transit':
                return 'bg-amber-100 text-amber-700';

            default:
                return 'bg-slate-100 text-slate-700';
        }
    };

    // ===============================
    // Load Order
    // ===============================

    const loadOrder = useCallback(async () => {
        if (!id || !Number.isFinite(Number(id))) {
            setError('Invalid Order ID.');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError('');

            // const response = await orderService.getById(Number(id));
            const response = await orderService.getAdminById(Number(id));
            const result = response.data as any;

            const orderData =
                result?.data?.data ??
                result?.data ??
                result;

            if (!orderData || !orderData.id) {
                throw new Error('Invalid order response');
            }

            // Map Backend Database Fields to Frontend Fields.
            const normalizedOrder: Order = {
                ...orderData,

                subtotal: Number(orderData.subtotal || 0),
                discount: Number(orderData.discount_amount || 0),
                delivery_fee: Number(orderData.delivery_fee || 0),
                tax: Number(orderData.tax_amount || 0),
                total: Number(orderData.total_amount || 0),

                address_line: orderData.delivery_address || '',
                notes: orderData.customer_note || '',

                items: orderData.items || [],
                payments: orderData.payments || [],
                shipments: orderData.shipments || [],
            };

            setOrder(normalizedOrder);
        } catch (err: any) {
            console.error('Order Load Error:', err?.response?.data || err);

            setError(
                err?.response?.data?.message ||
                'Order details ရယူ၍မရပါ။ API response နှင့် Login ကို စစ်ဆေးပါ။'
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        void loadOrder();
    }, [loadOrder]);

    // ===============================
    // Confirm Order
    // ===============================

    const handleConfirm = async () => {
        if (!order) return;

        if (!customerConfirmed) {
            await Swal.fire({
                icon: 'warning',
                title: 'Customer Confirmation လိုအပ်ပါသည်',
                text: 'Customer က Order ကို အတည်ပြုပြီးကြောင်း အရင်စစ်ဆေးပါ။',
                confirmButtonText: 'OK',
            });

            return;
        }

        const result = await Swal.fire({
            icon: 'question',
            title: 'Confirm Order?',
            text: `Order #${order.order_number} ကို Confirm လုပ်မှာ သေချာပါသလား။`,
            showCancelButton: true,
            confirmButtonText: 'Yes, Confirm',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#16a34a',
            reverseButtons: true,
        });

        if (!result.isConfirmed) return;

        try {
            setProcessing(true);

            await orderService.confirm(order.id);

            setCustomerConfirmed(false);

            await Swal.fire({
                icon: 'success',
                title: 'Order Confirmed',
                text: 'Order ကို အောင်မြင်စွာ Confirm လုပ်ပြီးပါပြီ။',
                confirmButtonColor: '#4f46e5',
            });

            await loadOrder();
        } catch (err: any) {
            await Swal.fire({
                icon: 'error',
                title: 'Confirm Failed',
                text:
                    err?.response?.data?.message ||
                    'Order Confirm လုပ်၍မရပါ။',
            });
        } finally {
            setProcessing(false);
        }
    };

    // ===============================
    // Cancel Order
    // ===============================

    const handleCancel = async () => {
        if (!order) return;

        const result = await Swal.fire({
            icon: 'warning',
            title: 'Cancel Order?',
            text: `Order #${order.order_number} ကို Cancel လုပ်မှာ သေချာပါသလား။`,
            showCancelButton: true,
            confirmButtonText: 'Yes, Cancel Order',
            cancelButtonText: 'Keep Order',
            confirmButtonColor: '#dc2626',
            reverseButtons: true,
        });

        if (!result.isConfirmed) return;

        try {
            setProcessing(true);

            await orderService.cancel(order.id);

            await Swal.fire({
                icon: 'success',
                title: 'Order Cancelled',
                text: 'Order ကို Cancel လုပ်ပြီးပါပြီ။',
            });

            await loadOrder();
        } catch (err: any) {
            await Swal.fire({
                icon: 'error',
                title: 'Cancel Failed',
                text:
                    err?.response?.data?.message ||
                    'Order Cancel လုပ်၍မရပါ။',
            });
        } finally {
            setProcessing(false);
        }
    };

    // ===============================
    // Update Payment
    // ===============================

    const handlePaymentUpdate = async (payment: Payment) => {
        if (!order) return;

        if (payment.status === 'paid') {
            await Swal.fire({
                icon: 'info',
                title: 'Payment Already Paid',
                text: 'Paid ဖြစ်ပြီးသော Payment ကို ဒီနေရာမှ ပြန်လည်ပြင်ဆင်၍မရပါ။',
            });

            return;
        }

        const statusResult = await Swal.fire({
            title: 'Update Payment Status',
            input: 'select',
            inputOptions: {
                pending: 'Pending',
                processing: 'Processing',
                paid: 'Paid',
                failed: 'Failed',
                cancelled: 'Cancelled',
            },
            inputValue: payment.status,
            inputPlaceholder: 'Select Payment Status',
            showCancelButton: true,
            confirmButtonText: 'Continue',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#4f46e5',
            inputValidator: (value) => {
                if (!value) {
                    return 'Payment Status ရွေးချယ်ပါ။';
                }
            },
        });

        if (!statusResult.isConfirmed || !statusResult.value) return;

        const newStatus = statusResult.value as string;

        let transactionReference =
            payment.transaction_reference || '';

        let failureReason = '';

        // Paid Confirmation
        if (newStatus === 'paid') {
            const referenceResult = await Swal.fire({
                icon: 'question',
                title: 'Confirm Payment Received',
                text: 'Customer ထံမှ ငွေလက်ခံရရှိကြောင်း စစ်ဆေးပြီးပြီလား။',
                input: 'text',
                inputLabel: 'Transaction Reference',
                inputValue: transactionReference,
                inputPlaceholder: 'Transaction ID / Reference',
                showCancelButton: true,
                confirmButtonText: 'Payment Received',
                cancelButtonText: 'Cancel',
                confirmButtonColor: '#16a34a',
                inputValidator: (value) => {
                    if (!value?.trim()) {
                        return 'Transaction Reference ထည့်ပါ။';
                    }
                },
            });

            if (!referenceResult.isConfirmed) return;

            transactionReference = referenceResult.value.trim();
        }

        // Failed Reason
        if (newStatus === 'failed') {
            const reasonResult = await Swal.fire({
                icon: 'warning',
                title: 'Payment Failed',
                input: 'textarea',
                inputLabel: 'Failure Reason',
                inputPlaceholder: 'ငွေပေးချေမှု မအောင်မြင်သည့်အကြောင်းရင်း...',
                showCancelButton: true,
                confirmButtonText: 'Continue',
                cancelButtonText: 'Cancel',
                confirmButtonColor: '#dc2626',
                inputValidator: (value) => {
                    if (!value?.trim()) {
                        return 'Failure Reason ထည့်ပါ။';
                    }
                },
            });

            if (!reasonResult.isConfirmed) return;

            failureReason = reasonResult.value.trim();
        }

        const confirmation = await Swal.fire({
            icon: 'question',
            title: 'Confirm Payment Update?',
            text: `${payment.status} → ${newStatus}`,
            showCancelButton: true,
            confirmButtonText: 'Yes, Update',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#4f46e5',
        });

        if (!confirmation.isConfirmed) return;

        try {
            setProcessing(true);

            await orderService.updatePayment(
                order.id,
                payment.id,
                {
                    status: newStatus,
                    transaction_reference:
                        transactionReference || undefined,
                    failure_reason:
                        failureReason || undefined,
                }
            );

            await Swal.fire({
                icon: 'success',
                title: 'Payment Updated',
                text: 'Payment Status ကို Update လုပ်ပြီးပါပြီ။',
            });

            await loadOrder();
        } catch (err: any) {
            await Swal.fire({
                icon: 'error',
                title: 'Payment Update Failed',
                text:
                    err?.response?.data?.message ||
                    'Payment Update မအောင်မြင်ပါ။',
            });
        } finally {
            setProcessing(false);
        }
    };

    // ===============================
    // Update Shipment Tracking
    // ===============================

    const handleShipmentUpdate = async (shipment: Shipment) => {
        if (!order) return;

        if (shipment.status === 'delivered') {
            await Swal.fire({
                icon: 'info',
                title: 'Already Delivered',
                text: 'Delivered ဖြစ်ပြီးသော Shipment ကို ပြန်လည်ပြင်ဆင်၍မရပါ။',
            });

            return;
        }

        const trackingResult = await Swal.fire({
            title: 'Tracking Number',
            input: 'text',
            inputValue: shipment.tracking_number || '',
            inputLabel: 'Delivery Tracking Number',
            inputPlaceholder: 'Enter Tracking Number',
            showCancelButton: true,
            confirmButtonText: 'Next',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#4f46e5',
        });

        if (!trackingResult.isConfirmed) return;

        const statusResult = await Swal.fire({
            title: 'Shipment Status',
            input: 'select',
            inputOptions: {
                pending: 'Pending',
                picked_up: 'Picked Up',
                in_transit: 'In Transit',
                delivered: 'Delivered',
                returned: 'Returned',
            },
            inputValue: shipment.status,
            inputPlaceholder: 'Select Shipment Status',
            showCancelButton: true,
            confirmButtonText: 'Next',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#4f46e5',
            inputValidator: (value) => {
                if (!value) {
                    return 'Shipment Status ရွေးချယ်ပါ။';
                }
            },
        });

        if (!statusResult.isConfirmed || !statusResult.value) return;

        const noteResult = await Swal.fire({
            title: 'Delivery Note',
            input: 'textarea',
            inputValue: shipment.delivery_note || '',
            inputLabel: 'Delivery Information',
            inputPlaceholder: 'Delivery information...',
            showCancelButton: true,
            confirmButtonText: 'Continue',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#4f46e5',
        });

        if (!noteResult.isConfirmed) return;

        const newStatus = statusResult.value as string;

        const confirmation = await Swal.fire({
            icon: 'question',
            title: 'Confirm Shipment Update?',
            text: `Tracking: ${trackingResult.value || '-'} | Status: ${newStatus}`,
            showCancelButton: true,
            confirmButtonText: 'Yes, Update',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#4f46e5',
        });

        if (!confirmation.isConfirmed) return;

        try {
            setProcessing(true);

            await orderService.updateShipment(
                order.id,
                shipment.id,
                {
                    tracking_number:
                        trackingResult.value || undefined,
                    status: newStatus,
                    delivery_note:
                        noteResult.value || undefined,
                }
            );

            await Swal.fire({
                icon: 'success',
                title: 'Shipment Updated',
                text: 'Tracking Information ကို Update လုပ်ပြီးပါပြီ။',
            });

            await loadOrder();
        } catch (err: any) {
            await Swal.fire({
                icon: 'error',
                title: 'Shipment Update Failed',
                text:
                    err?.response?.data?.message ||
                    'Shipment Update မအောင်မြင်ပါ။',
            });
        } finally {
            setProcessing(false);
        }
    };

    // ===============================
    // Loading
    // ===============================

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                    <p className="mt-4 text-sm text-slate-500">
                        Loading order...
                    </p>
                </div>
            </div>
        );
    }

    // ===============================
    // Error
    // ===============================

    if (error || !order) {
        return (
            <div className="min-h-screen bg-slate-50 p-8">
                <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-white p-8 text-center">
                    <h2 className="text-xl font-bold text-red-600">
                        Unable to Load Order
                    </h2>

                    <p className="mt-3 text-sm text-slate-500">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() => void loadOrder()}
                        className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-white hover:bg-indigo-700"
                    >
                        Try Again
                    </button>

                    <div>
                        <Link
                            to="/admin/orders"
                            className="mt-5 inline-block text-indigo-600"
                        >
                            Back to Orders
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // ===============================
    // Action Permissions
    // ===============================

    const canConfirm =
        order.status === 'pending_confirmation';

    const canCancel = [
        'draft',
        'pending_confirmation',
        'confirmed',
    ].includes(order.status);

    // ===============================
    // UI
    // ===============================

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
            <div className="mx-auto max-w-6xl">

                {/* Header */}
                <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <Link
                            to="/admin/orders"
                            className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
                        >
                            ← Back to Orders
                        </Link>

                        <h1 className="mt-3 text-3xl font-bold text-slate-900">
                            Order Details
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Order #{order.order_number}
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <span
                            className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${statusClass(order.status)}`}
                        >
                            {order.status.replaceAll('_', ' ')}
                        </span>

                        <span
                            className={`rounded-full px-4 py-2 text-sm font-semibold capitalize ${statusClass(order.payment_status)}`}
                        >
                            Payment: {order.payment_status.replaceAll('_', ' ')}
                        </span>
                    </div>
                </div>

                <div className="grid gap-6 lg:grid-cols-3">

                    <div className="space-y-6 lg:col-span-2">

                        {/* Customer Information */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="mb-5 text-lg font-bold text-slate-900">
                                Customer Information
                            </h2>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs text-slate-400">
                                        Customer Name
                                    </p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {order.customer_name || '-'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Phone Number
                                    </p>
                                    <p className="mt-1 font-semibold text-slate-800">
                                        {order.customer_phone || '-'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Email
                                    </p>
                                    <p className="mt-1 text-sm text-slate-700">
                                        {order.customer_email || '-'}
                                    </p>
                                </div>

                                <div>
                                    <p className="text-xs text-slate-400">
                                        Sales Channel
                                    </p>
                                    <p className="mt-1 font-semibold capitalize text-slate-800">
                                        {order.channel || '-'}
                                    </p>
                                </div>
                            </div>

                            <div className="mt-5 border-t border-slate-100 pt-5">
                                <p className="text-xs text-slate-400">
                                    Delivery Address
                                </p>

                                <p className="mt-2 text-sm text-slate-700">
                                    {[
                                        order.region,
                                        order.township,
                                        order.city,
                                        order.address_line,
                                    ]
                                        .filter(Boolean)
                                        .join(', ') || 'No address provided'}
                                </p>
                            </div>

                            <div className="mt-5 border-t border-slate-100 pt-5">
                                <p className="text-xs text-slate-400">
                                    Created At
                                </p>
                                <p className="mt-1 text-sm text-slate-700">
                                    {formatDate(order.created_at)}
                                </p>
                            </div>
                        </section>

                        {/* Order Items */}
                        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                            <div className="border-b border-slate-100 p-6">
                                <h2 className="text-lg font-bold text-slate-900">
                                    Order Items
                                </h2>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[600px] text-left">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="px-6 py-4">Product</th>
                                            <th className="px-6 py-4">Qty</th>
                                            <th className="px-6 py-4">Unit Price</th>
                                            <th className="px-6 py-4">Total</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {order.items.map(item => (
                                            <tr key={item.id}>
                                                <td className="px-6 py-5">
                                                    <p className="font-semibold text-slate-800">
                                                        {item.product_name}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        {item.sku || item.variant_name || '-'}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-5 text-sm text-slate-700">
                                                    {item.quantity}
                                                </td>

                                                <td className="px-6 py-5 text-sm text-slate-700">
                                                    {formatMoney(item.unit_price)}
                                                </td>

                                                <td className="px-6 py-5 font-semibold text-slate-800">
                                                    {formatMoney(item.line_total)}
                                                </td>
                                            </tr>
                                        ))}

                                        {order.items.length === 0 && (
                                            <tr>
                                                <td
                                                    colSpan={4}
                                                    className="p-8 text-center text-sm text-slate-500"
                                                >
                                                    No order items found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </section>

                        {/* Payment Information */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                <h2 className="text-lg font-bold text-slate-900">
                                    Payment Information
                                </h2>

                                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                    {order.payments.length} Payment(s)
                                </span>
                            </div>

                            {order.payments.length > 0 ? (
                                <div className="space-y-5">
                                    {order.payments.map(payment => (
                                        <div
                                            key={payment.id}
                                            className="rounded-xl border border-slate-100 p-4"
                                        >
                                            <div className="flex flex-wrap justify-between gap-3">
                                                <div>
                                                    <p className="font-semibold capitalize text-slate-800">
                                                        {payment.method}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Provider: {payment.provider || '-'}
                                                    </p>

                                                    <p className="mt-1 text-xs text-slate-400">
                                                        Reference: {payment.transaction_reference || 'No reference'}
                                                    </p>

                                                    {payment.failure_reason && (
                                                        <p className="mt-2 text-xs text-red-600">
                                                            Reason: {payment.failure_reason}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="text-right">
                                                    <p className="font-semibold text-slate-800">
                                                        {formatMoney(payment.amount)}
                                                    </p>

                                                    <span
                                                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs capitalize ${statusClass(payment.status)}`}
                                                    >
                                                        {payment.status}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="mt-4 border-t border-slate-100 pt-3">
                                                <button
                                                    type="button"
                                                    onClick={() => void handlePaymentUpdate(payment)}
                                                    disabled={
                                                        processing ||
                                                        payment.status === 'paid' ||
                                                        payment.status === 'cancelled'
                                                    }
                                                    className="rounded-lg bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    {processing ? 'Processing...' : 'Update Payment'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500">
                                    No payment records found.
                                </p>
                            )}
                        </section>

                        {/* Shipment Information */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                                <h2 className="text-lg font-bold text-slate-900">
                                    Delivery Information
                                </h2>

                                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                                    {order.shipments.length} Shipment(s)
                                </span>
                            </div>

                            {order.shipments.length > 0 ? (
                                <div className="space-y-4">
                                    {order.shipments.map(shipment => (
                                        <div
                                            key={shipment.id}
                                            className="rounded-xl border border-slate-100 p-4"
                                        >
                                            <div className="flex flex-wrap justify-between gap-3">
                                                <div>
                                                    <p className="text-xs text-slate-400">
                                                        Tracking Number
                                                    </p>

                                                    <p className="mt-1 font-semibold text-slate-800">
                                                        {shipment.tracking_number || 'Tracking not assigned'}
                                                    </p>

                                                    <span
                                                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs capitalize ${statusClass(shipment.status)}`}
                                                    >
                                                        {shipment.status.replaceAll('_', ' ')}
                                                    </span>

                                                    {shipment.shipped_at && (
                                                        <p className="mt-2 text-xs text-slate-400">
                                                            Shipped: {formatDate(shipment.shipped_at)}
                                                        </p>
                                                    )}

                                                    {shipment.delivered_at && (
                                                        <p className="mt-1 text-xs text-green-600">
                                                            Delivered: {formatDate(shipment.delivered_at)}
                                                        </p>
                                                    )}

                                                    {shipment.delivery_note && (
                                                        <p className="mt-2 text-sm text-slate-500">
                                                            {shipment.delivery_note}
                                                        </p>
                                                    )}
                                                </div>

                                                <p className="font-semibold text-slate-800">
                                                    {formatMoney(shipment.shipping_fee)}
                                                </p>
                                            </div>

                                            <div className="mt-4 border-t border-slate-100 pt-3">
                                                <button
                                                    type="button"
                                                    onClick={() => void handleShipmentUpdate(shipment)}
                                                    disabled={
                                                        processing ||
                                                        shipment.status === 'delivered'
                                                    }
                                                    className="rounded-lg bg-indigo-50 px-4 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 disabled:cursor-not-allowed disabled:opacity-40"
                                                >
                                                    {processing ? 'Processing...' : 'Update Tracking'}
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500">
                                    No shipment created yet.
                                </p>
                            )}
                        </section>
                    </div>

                    {/* Summary and Actions */}
                    <aside className="space-y-6">

                        {/* Order Summary */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="mb-5 text-lg font-bold text-slate-900">
                                Order Summary
                            </h2>

                            <div className="space-y-4 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-slate-500">Subtotal</span>
                                    <span className="font-medium">
                                        {formatMoney(order.subtotal)}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-slate-500">Discount</span>
                                    <span className="font-medium">
                                        {formatMoney(order.discount)}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-slate-500">Delivery Fee</span>
                                    <span className="font-medium">
                                        {formatMoney(order.delivery_fee)}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-slate-500">Tax</span>
                                    <span className="font-medium">
                                        {formatMoney(order.tax)}
                                    </span>
                                </div>

                                <div className="border-t border-slate-100 pt-4">
                                    <div className="flex justify-between text-base">
                                        <span className="font-bold text-slate-900">
                                            Grand Total
                                        </span>

                                        <span className="font-bold text-indigo-600">
                                            {formatMoney(order.total)}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Order Actions */}
                        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="mb-4 text-lg font-bold text-slate-900">
                                Order Approval
                            </h2>

                            {canConfirm && (
                                <>
                                    <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4">
                                        <label className="flex cursor-pointer items-start gap-3 text-sm text-amber-900">
                                            <input
                                                type="checkbox"
                                                checked={customerConfirmed}
                                                onChange={e =>
                                                    setCustomerConfirmed(e.target.checked)
                                                }
                                                disabled={processing}
                                                className="mt-1 h-4 w-4 accent-indigo-600"
                                            />

                                            <span>
                                                Customer က Order အသေးစိတ်နှင့်
                                                စုစုပေါင်းကျသင့်ငွေကို အတည်ပြုပြီးကြောင်း
                                                ကျွန်ုပ်စစ်ဆေးပြီးပါပြီ။
                                            </span>
                                        </label>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => void handleConfirm()}
                                        disabled={processing || !customerConfirmed}
                                        className="w-full rounded-xl bg-green-600 px-4 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        {processing ? 'Processing...' : '✓ Confirm Order'}
                                    </button>
                                </>
                            )}

                            {canCancel && (
                                <button
                                    type="button"
                                    onClick={() => void handleCancel()}
                                    disabled={processing}
                                    className="mt-3 w-full rounded-xl border border-red-200 bg-white px-4 py-3 font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                >
                                    {processing ? 'Processing...' : 'Cancel Order'}
                                </button>
                            )}

                            {!canConfirm && !canCancel && (
                                <p className="text-sm text-slate-500">
                                    No further actions are available for this order.
                                </p>
                            )}

                            {order.notes && (
                                <div className="mt-5 border-t border-slate-100 pt-5">
                                    <p className="text-xs font-semibold text-slate-400">
                                        CUSTOMER NOTES
                                    </p>

                                    <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">
                                        {order.notes}
                                    </p>
                                </div>
                            )}

                            {order.invoice && (
                                <div className="mt-5 border-t border-slate-100 pt-5">
                                    <p className="text-xs font-semibold text-slate-400">
                                        INVOICE
                                    </p>

                                    <p className="mt-2 font-semibold text-slate-800">
                                        {order.invoice.invoice_number}
                                    </p>

                                    <span
                                        className={`mt-2 inline-block rounded-full px-3 py-1 text-xs capitalize ${statusClass(order.invoice.status)}`}
                                    >
                                        {order.invoice.status}
                                    </span>
                                </div>
                            )}
                        </section>
                    </aside>
                </div>
            </div>
        </div>
    );
}
