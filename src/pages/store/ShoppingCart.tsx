
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';

const money = (value: number) =>
    new Intl.NumberFormat('en-US').format(value || 0) + ' MMK';

export default function ShoppingCart() {
    const {
        cart,
        loading,
        updateQuantity,
        removeItem,
        clearCart,
    } = useCart();

    const navigate = useNavigate();

    const [busyId, setBusyId] = useState<number | null>(null);
    const [clearing, setClearing] = useState(false);
    const [error, setError] = useState('');

    const handleQuantity = async (
        itemId: number,
        quantity: number
    ) => {
        if (quantity < 1 || quantity > 99) return;

        try {
            setBusyId(itemId);
            setError('');

            await updateQuantity(itemId, quantity);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                'Quantity update failed.'
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleRemove = async (itemId: number) => {
        if (!window.confirm('Remove this product from cart?')) {
            return;
        }

        try {
            setBusyId(itemId);
            setError('');

            await removeItem(itemId);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                'Unable to remove item.'
            );
        } finally {
            setBusyId(null);
        }
    };

    const handleClear = async () => {
        if (!window.confirm('Clear your entire cart?')) return;

        try {
            setClearing(true);
            setError('');

            await clearCart();
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                'Unable to clear cart.'
            );
        } finally {
            setClearing(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="text-gray-500 animate-pulse">
                    Loading your cart...
                </div>
            </div>
        );
    }

    const items = cart?.items || [];

    return (
        <div className="min-h-screen bg-slate-50 py-10 px-4">
            <div className="max-w-7xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <p className="text-sm text-indigo-600 font-semibold tracking-wider">
                        YOUR SHOPPING BAG
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mt-2">
                        Shopping Cart
                    </h1>

                    <p className="text-slate-500 mt-2">
                        Review your products before checkout.
                    </p>
                </div>

                {/* Error */}
                {error && (
                    <div className="mb-6 rounded-xl bg-red-50 border border-red-200 p-4 text-red-700">
                        {error}
                    </div>
                )}

                {/* Empty Cart */}
                {items.length === 0 ? (
                    <div className="bg-white rounded-3xl p-12 text-center shadow-sm border border-slate-100">
                        <div className="text-6xl mb-5">
                            🛒
                        </div>

                        <h2 className="text-2xl font-bold text-slate-900">
                            Your cart is empty
                        </h2>

                        <p className="text-slate-500 mt-3">
                            Discover products and start shopping.
                        </p>

                        <Link
                            to="/products"
                            className="inline-flex mt-7 px-7 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 transition"
                        >
                            Explore Products
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                        {/* Cart Items */}
                        <div className="lg:col-span-2 space-y-4">

                            <div className="flex justify-between items-center">
                                <p className="font-semibold text-slate-700">
                                    {cart?.items_count ?? items.length} Items
                                </p>

                                <button
                                    type="button"
                                    disabled={clearing}
                                    onClick={handleClear}
                                    className="text-sm text-red-500 hover:text-red-700 disabled:opacity-50"
                                >
                                    {clearing ? 'Clearing...' : 'Clear Cart'}
                                </button>
                            </div>

                            {items.map((item) => {
                                /*
                                 * Private Backblaze B2 image URL
                                 * Laravel must return image_url.
                                 */
                                const imageUrl =
                                    (item as any).image_url ||
                                    (item as any).product?.image_url ||
                                    (item as any).product?.images?.find(
                                        (image: any) =>
                                            image.is_primary && image.image_url
                                    )?.image_url ||
                                    (item as any).product?.images?.find(
                                        (image: any) => image.image_url
                                    )?.image_url ||
                                    null;

                                return (
                                    <div
                                        key={item.id}
                                        className="bg-white rounded-2xl p-4 md:p-5 border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-5"
                                    >
                                        {/* Product Image */}
                                        <Link
                                            to={`/products/${item.product.slug}`}
                                            className="w-full sm:w-32 h-32 shrink-0 rounded-xl bg-slate-100 overflow-hidden"
                                        >
                                            {imageUrl ? (
                                                <img
                                                    src={imageUrl}
                                                    alt={item.product.name}
                                                    className="w-full h-full object-cover"
                                                    loading="lazy"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center text-3xl">
                                                    📦
                                                </div>
                                            )}
                                        </Link>

                                        {/* Product Details */}
                                        <div className="flex-1 min-w-0">

                                            <Link
                                                to={`/products/${item.product.slug}`}
                                                className="font-bold text-lg text-slate-900 hover:text-indigo-600 transition"
                                            >
                                                {item.product.name}
                                            </Link>

                                            {item.variant && (
                                                <>
                                                    <p className="text-sm text-slate-500 mt-1">
                                                        {item.variant.name || item.variant.sku}
                                                    </p>

                                                    <p className="text-xs text-slate-400 mt-1">
                                                        SKU: {item.variant.sku}
                                                    </p>
                                                </>
                                            )}

                                            {item.price_changed && (
                                                <p className="text-sm text-amber-600 mt-2">
                                                    Price changed since added. Current price is shown.
                                                </p>
                                            )}

                                            {/* Quantity and Price */}
                                            <div className="flex flex-wrap items-center justify-between gap-4 mt-5">

                                                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">

                                                    <button
                                                        type="button"
                                                        disabled={
                                                            busyId === item.id ||
                                                            item.quantity <= 1
                                                        }
                                                        onClick={() =>
                                                            handleQuantity(
                                                                item.id,
                                                                item.quantity - 1
                                                            )
                                                        }
                                                        className="px-4 py-2 hover:bg-slate-100 disabled:opacity-40"
                                                    >
                                                        −
                                                    </button>

                                                    <span className="px-4 font-semibold min-w-12 text-center">
                                                        {item.quantity}
                                                    </span>

                                                    <button
                                                        type="button"
                                                        disabled={
                                                            busyId === item.id ||
                                                            item.quantity >= 99
                                                        }
                                                        onClick={() =>
                                                            handleQuantity(
                                                                item.id,
                                                                item.quantity + 1
                                                            )
                                                        }
                                                        className="px-4 py-2 hover:bg-slate-100 disabled:opacity-40"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <div className="text-right">
                                                    <p className="font-bold text-lg text-slate-900">
                                                        {money(item.line_total)}
                                                    </p>

                                                    <p className="text-xs text-slate-400">
                                                        {money(item.unit_price)} each
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Remove */}
                                            <button
                                                type="button"
                                                disabled={busyId === item.id}
                                                onClick={() =>
                                                    handleRemove(item.id)
                                                }
                                                className="text-sm text-red-500 mt-4 hover:underline disabled:opacity-50"
                                            >
                                                {busyId === item.id
                                                    ? 'Processing...'
                                                    : 'Remove'}
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Order Summary */}
                        <aside className="lg:col-span-1">
                            <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm sticky top-6">

                                <h2 className="text-xl font-bold text-slate-900">
                                    Order Summary
                                </h2>

                                <div className="flex justify-between mt-7 text-slate-500">
                                    <span>Items</span>
                                    <span>
                                        {cart?.items_count ?? items.length}
                                    </span>
                                </div>

                                <div className="flex justify-between mt-4 text-slate-500">
                                    <span>Subtotal</span>
                                    <span>
                                        {money(cart?.subtotal || 0)}
                                    </span>
                                </div>

                                <div className="border-t border-dashed border-slate-200 my-6" />

                                <div className="flex justify-between text-lg font-bold">
                                    <span>Total</span>

                                    <span className="text-indigo-600">
                                        {money(cart?.subtotal || 0)}
                                    </span>
                                </div>

                                <p className="text-xs text-slate-400 mt-3">
                                    Delivery fees will be calculated during checkout.
                                </p>

                                <button
                                    type="button"
                                    onClick={() => navigate('/checkout')}
                                    className="w-full mt-7 py-4 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 transition"
                                >
                                    Proceed to Checkout →
                                </button>

                                <Link
                                    to="/products"
                                    className="block text-center mt-5 text-sm text-slate-500 hover:text-indigo-600"
                                >
                                    Continue Shopping
                                </Link>
                            </div>
                        </aside>
                    </div>
                )}
            </div>
        </div>
    );
}
