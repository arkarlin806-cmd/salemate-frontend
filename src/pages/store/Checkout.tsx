
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';

import { useCart } from '../../context/CartContext';
import checkoutService, {
    type DeliveryOptions,
    type CheckoutPayload,
} from '../../services/checkoutService';

const money = (value: number) =>
    `${Number(value || 0).toLocaleString('en-US')} MMK`;

const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (character) => {
        const entities: Record<string, string> = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;',
        };

        return entities[character];
    });

interface FormState {
    name: string;
    phone: string;
    email: string;
    delivery_service_id: string;
    delivery_township_id: string;
    delivery_address: string;
    landmark: string;
    payment_method: 'cod' | 'online';
    payment_provider: string;
    customer_note: string;
}

const initialForm: FormState = {
    name: '',
    phone: '',
    email: '',
    delivery_service_id: '',
    delivery_township_id: '',
    delivery_address: '',
    landmark: '',
    payment_method: 'cod',
    payment_provider: '',
    customer_note: '',
};

export default function Checkout() {
    const navigate = useNavigate();

    const { cart, loading: cartLoading, clearCart } = useCart();

    const [form, setForm] = useState<FormState>(initialForm);

    const [delivery, setDelivery] = useState<DeliveryOptions>({
        services: [],
        townships: [],
    });

    const [loadingOptions, setLoadingOptions] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [pageError, setPageError] = useState('');

    const items = cart?.items ?? [];

    const selectedTownship = useMemo(
        () =>
            delivery.townships.find(
                (township) =>
                    String(township.id) === form.delivery_township_id
            ),
        [delivery.townships, form.delivery_township_id]
    );

    const selectedService = useMemo(
        () =>
            delivery.services.find(
                (service) =>
                    String(service.id) === form.delivery_service_id
            ),
        [delivery.services, form.delivery_service_id]
    );

    useEffect(() => {
        let cancelled = false;

        const loadOptions = async () => {
            try {
                setLoadingOptions(true);

                const data =
                    await checkoutService.getDeliveryOptions();

                if (!cancelled) {
                    setDelivery(data);
                }
            } catch (error: any) {
                if (!cancelled) {
                    setPageError(
                        error.response?.data?.message ||
                        'Unable to load delivery options.'
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoadingOptions(false);
                }
            }
        };

        void loadOptions();

        return () => {
            cancelled = true;
        };
    }, []);

    const handleChange = (
        field: keyof FormState,
        value: string
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const subtotal = cart?.subtotal ?? 0;

    // Private B2 images must use Laravel-generated image_url.
    // Do not construct /storage URLs for private B2 objects.
    const getCartImageUrl = (item: (typeof items)[number]): string | null => {
        const cartItem = item as typeof item & {
            image_url?: string | null;
        };

        const imageUrl = cartItem.image_url || item.image;

        if (!imageUrl) return null;

        // Allow an already generated absolute URL only.
        if (/^https?:\/\//i.test(imageUrl)) {
            return imageUrl;
        }

        return null;
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (items.length === 0) {
            await Swal.fire({
                icon: 'warning',
                title: 'Your cart is empty',
                text: 'Please add products before checkout.',
            });

            navigate('/products');
            return;
        }

        if (!selectedService || !selectedTownship) {
            await Swal.fire({
                icon: 'warning',
                title: 'Delivery information required',
                text: 'Please select a delivery service and township.',
            });
            return;
        }

        if (
            form.payment_method === 'online' &&
            !form.payment_provider.trim()
        ) {
            await Swal.fire({
                icon: 'warning',
                title: 'Payment provider required',
                text: 'Please enter your online payment provider.',
            });
            return;
        }

        const confirmation = await Swal.fire({
            icon: 'question',
            title: 'Place your order?',
            html: `
                <div class="text-left text-sm">
                    <p><b>Name:</b> ${escapeHtml(form.name)}</p>
                    <p><b>Phone:</b> ${escapeHtml(form.phone)}</p>
                    <p><b>Delivery:</b> ${escapeHtml(selectedService.name)}</p>
                    <p><b>Township:</b> ${escapeHtml(selectedTownship.name)}</p>
                    <p><b>Payment:</b> ${
                        form.payment_method === 'cod'
                            ? 'Cash on Delivery'
                            : 'Online Payment'
                    }</p>
                    <p class="mt-3 font-bold">
                        Cart subtotal: ${money(subtotal)}
                    </p>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'Create Order',
            cancelButtonText: 'Review Again',
            confirmButtonColor: '#4f46e5',
        });

        if (!confirmation.isConfirmed) return;

        const payload: CheckoutPayload = {
            customer: {
                name: form.name.trim(),
                phone: form.phone.trim(),
                ...(form.email.trim()
                    ? { email: form.email.trim() }
                    : {}),
            },

            channel: 'website',

            items: items.map((item) => ({
                product_variant_id: item.variant.id,
                quantity: item.quantity,
            })),

            delivery_service_id: Number(form.delivery_service_id),

            delivery_township_id: Number(form.delivery_township_id),

            region: selectedTownship.region || '',
            township: selectedTownship.name,

            delivery_address: form.delivery_address.trim(),

            ...(form.landmark.trim()
                ? { landmark: form.landmark.trim() }
                : {}),

            payment_method: form.payment_method,

            ...(form.payment_method === 'online'
                ? {
                    payment_provider: form.payment_provider.trim(),
                }
                : {}),

            ...(form.customer_note.trim()
                ? { customer_note: form.customer_note.trim() }
                : {}),
        };

        try {
            setSubmitting(true);
            setPageError('');

            const response =
                await checkoutService.createOrder(payload);

            const order = response.data;

            // Order has already been created.
            // Cart cleanup is best-effort.
            try {
                await clearCart();
            } catch (cleanupError) {
                console.error(
                    'Cart cleanup failed after order creation:',
                    cleanupError
                );
            }

            await Swal.fire({
                icon: 'success',
                title: 'Order Draft Created!',
                text:
                    response.message ||
                    'Your order has been submitted and is waiting for confirmation.',
                confirmButtonText: 'View Order',
                confirmButtonColor: '#4f46e5',
            });

            navigate(`/orders/${order.id}`);
        } catch (error: any) {
            console.error(error);

            const responseData = error.response?.data;

            let message =
                responseData?.message ||
                'Unable to create your order. Please try again.';

            if (responseData?.errors) {
                const firstError = Object.values(
                    responseData.errors
                ).flat()[0];

                if (firstError) {
                    message = String(firstError);
                }
            }

            await Swal.fire({
                icon: 'error',
                title: 'Checkout Failed',
                text: message,
                confirmButtonColor: '#4f46e5',
            });
        } finally {
            setSubmitting(false);
        }
    };

    if (cartLoading || loadingOptions) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
            </div>
        );
    }

    if (items.length === 0) {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center bg-slate-50 px-4 text-center">
                <div className="text-6xl">🛒</div>

                <h1 className="mt-5 text-2xl font-black text-slate-900">
                    Your cart is empty
                </h1>

                <p className="mt-2 text-slate-500">
                    Add products before proceeding to checkout.
                </p>

                <Link
                    to="/products"
                    className="mt-6 rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white"
                >
                    Browse Products
                </Link>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                <div className="mb-8">
                    <Link
                        to="/cart"
                        className="text-sm font-semibold text-indigo-600 hover:underline"
                    >
                        ← Back to Cart
                    </Link>

                    <h1 className="mt-4 text-3xl font-black text-slate-900 sm:text-4xl">
                        Checkout
                    </h1>

                    <p className="mt-2 text-slate-500">
                        Enter your delivery and payment information.
                    </p>
                </div>

                {pageError && (
                    <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {pageError}
                    </div>
                )}

                <form
                    onSubmit={handleSubmit}
                    className="grid items-start gap-8 lg:grid-cols-3"
                >
                    <div className="space-y-6 lg:col-span-2">

                        {/* Customer Information */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <h2 className="text-xl font-black text-slate-900">
                                01. Customer Information
                            </h2>

                            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-bold text-slate-700">
                                        Full Name *
                                    </label>

                                    <input
                                        required
                                        maxLength={150}
                                        value={form.name}
                                        onChange={(e) =>
                                            handleChange('name', e.target.value)
                                        }
                                        placeholder="Enter your full name"
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-bold text-slate-700">
                                        Phone Number *
                                    </label>

                                    <input
                                        required
                                        type="tel"
                                        maxLength={30}
                                        value={form.phone}
                                        onChange={(e) =>
                                            handleChange('phone', e.target.value)
                                        }
                                        placeholder="09xxxxxxxxx"
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-bold text-slate-700">
                                        Email (Optional)
                                    </label>

                                    <input
                                        type="email"
                                        maxLength={150}
                                        value={form.email}
                                        onChange={(e) =>
                                            handleChange('email', e.target.value)
                                        }
                                        placeholder="example@email.com"
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Delivery Information */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <h2 className="text-xl font-black text-slate-900">
                                02. Delivery Information
                            </h2>

                            <div className="mt-6 grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-bold text-slate-700">
                                        Delivery Service *
                                    </label>

                                    <select
                                        required
                                        value={form.delivery_service_id}
                                        onChange={(e) =>
                                            handleChange(
                                                'delivery_service_id',
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                    >
                                        <option value="">
                                            Select delivery service
                                        </option>

                                        {delivery.services.map((service) => (
                                            <option
                                                key={service.id}
                                                value={service.id}
                                            >
                                                {service.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-bold text-slate-700">
                                        Township *
                                    </label>

                                    <select
                                        required
                                        value={form.delivery_township_id}
                                        onChange={(e) =>
                                            handleChange(
                                                'delivery_township_id',
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                    >
                                        <option value="">
                                            Select township
                                        </option>

                                        {delivery.townships.map((township) => (
                                            <option
                                                key={township.id}
                                                value={township.id}
                                            >
                                                {township.name}
                                                {township.region
                                                    ? ` - ${township.region}`
                                                    : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-bold text-slate-700">
                                        Full Delivery Address *
                                    </label>

                                    <textarea
                                        required
                                        rows={3}
                                        maxLength={1000}
                                        value={form.delivery_address}
                                        onChange={(e) =>
                                            handleChange(
                                                'delivery_address',
                                                e.target.value
                                            )
                                        }
                                        placeholder="House number, street, ward, township..."
                                        className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-bold text-slate-700">
                                        Landmark (Optional)
                                    </label>

                                    <input
                                        maxLength={255}
                                        value={form.landmark}
                                        onChange={(e) =>
                                            handleChange('landmark', e.target.value)
                                        }
                                        placeholder="Near school, market, etc."
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </div>
                        </section>

                        {/* Payment */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <h2 className="text-xl font-black text-slate-900">
                                03. Payment Method
                            </h2>

                            <div className="mt-6 grid gap-4 sm:grid-cols-2">
                                <button
                                    type="button"
                                    onClick={() =>
                                        handleChange('payment_method', 'cod')
                                    }
                                    className={`rounded-2xl border p-5 text-left transition ${
                                        form.payment_method === 'cod'
                                            ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100'
                                            : 'border-slate-200 hover:border-indigo-300'
                                    }`}
                                >
                                    <span className="text-2xl">💵</span>

                                    <span className="mt-3 block font-black text-slate-900">
                                        Cash on Delivery
                                    </span>

                                    <span className="mt-1 block text-xs text-slate-500">
                                        Pay when your order arrives.
                                    </span>
                                </button>

                                <button
                                    type="button"
                                    onClick={() =>
                                        handleChange('payment_method', 'online')
                                    }
                                    className={`rounded-2xl border p-5 text-left transition ${
                                        form.payment_method === 'online'
                                            ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100'
                                            : 'border-slate-200 hover:border-indigo-300'
                                    }`}
                                >
                                    <span className="text-2xl">📱</span>

                                    <span className="mt-3 block font-black text-slate-900">
                                        Online Payment
                                    </span>

                                    <span className="mt-1 block text-xs text-slate-500">
                                        Select your payment provider.
                                    </span>
                                </button>
                            </div>

                            {form.payment_method === 'online' && (
                                <div className="mt-5">
                                    <label className="mb-2 block text-sm font-bold text-slate-700">
                                        Payment Provider *
                                    </label>

                                    <input
                                        required
                                        maxLength={100}
                                        value={form.payment_provider}
                                        onChange={(e) =>
                                            handleChange(
                                                'payment_provider',
                                                e.target.value
                                            )
                                        }
                                        placeholder="Enter configured provider name"
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                                    />

                                    <p className="mt-2 text-xs text-slate-500">
                                        Payment is not considered successful
                                        until the payment is verified.
                                    </p>
                                </div>
                            )}
                        </section>

                        {/* Additional Note */}
                        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
                            <h2 className="text-xl font-black text-slate-900">
                                04. Additional Note
                            </h2>

                            <textarea
                                rows={3}
                                maxLength={1000}
                                value={form.customer_note}
                                onChange={(e) =>
                                    handleChange(
                                        'customer_note',
                                        e.target.value
                                    )
                                }
                                placeholder="Any special instructions for your order..."
                                className="mt-5 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                            />
                        </section>
                    </div>

                    {/* Order Summary */}
                    <aside className="lg:sticky lg:top-6">
                        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                            <h2 className="text-xl font-black text-slate-900">
                                Order Summary
                            </h2>

                            <div className="mt-6 space-y-4">
                                {items.map((item) => {
                                    const imageUrl = getCartImageUrl(item);

                                    return (
                                        <div
                                            key={item.id}
                                            className="flex gap-3"
                                        >
                                            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                                                {imageUrl ? (
                                                    <img
                                                        src={imageUrl}
                                                        alt={item.product.name}
                                                        loading="lazy"
                                                        className="h-full w-full object-cover"
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = 'none';
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="flex h-full items-center justify-center text-2xl">
                                                        📦
                                                    </div>
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="line-clamp-2 text-sm font-bold text-slate-800">
                                                    {item.product.name}
                                                </p>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    {item.variant.name || item.variant.sku}
                                                    {' '}× {item.quantity}
                                                </p>
                                            </div>

                                            <p className="shrink-0 text-sm font-bold text-slate-900">
                                                {money(item.line_total)}
                                            </p>
                                        </div>
                                    );
                                })}
                            </div>

                            <div className="my-6 border-t border-dashed border-slate-200" />

                            <div className="flex justify-between text-sm text-slate-500">
                                <span>Subtotal</span>
                                <span>{money(subtotal)}</span>
                            </div>

                            <div className="mt-3 flex justify-between text-sm text-slate-500">
                                <span>Delivery Fee</span>
                                <span>Calculated by server</span>
                            </div>

                            <div className="my-6 border-t border-slate-200" />

                            <div className="flex justify-between gap-3 text-lg font-black text-slate-900">
                                <span>Product Subtotal</span>

                                <span className="text-indigo-700">
                                    {money(subtotal)}
                                </span>
                            </div>

                            <p className="mt-3 text-xs leading-5 text-slate-400">
                                Final delivery fee and total will be
                                calculated by the server when the order
                                draft is created.
                            </p>

                            <button
                                type="submit"
                                disabled={
                                    submitting ||
                                    items.length === 0 ||
                                    !delivery.services.length ||
                                    !delivery.townships.length
                                }
                                className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-4 font-black text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {submitting
                                    ? 'Creating Order...'
                                    : 'Place Order →'}
                            </button>

                            <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                                Your order will be created as a draft
                                and will wait for confirmation.
                            </p>
                        </div>
                    </aside>
                </form>
            </div>
        </main>
    );
}
