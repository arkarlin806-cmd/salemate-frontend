
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';

import storefrontService, {
    type StoreProduct,
    type StoreProductVariant,
} from '../../services/storefrontService';

import { useCart } from '../../context/CartContext';

function ProductDetails() {
    const { slug } = useParams();

    const { addToCart } = useCart();

    const [product, setProduct] = useState<StoreProduct | null>(null);

    const [selectedVariant, setSelectedVariant] =
        useState<StoreProductVariant | null>(null);

    const [selectedImage, setSelectedImage] = useState(0);

    const [quantity, setQuantity] = useState(1);

    const [loading, setLoading] = useState(true);

    const [adding, setAdding] = useState(false);

    useEffect(() => {
        let cancelled = false;

        const loadProduct = async () => {
            setLoading(true);
            setProduct(null);
            setSelectedVariant(null);
            setSelectedImage(0);
            setQuantity(1);

            try {
                const response = await storefrontService.getProduct(
                    slug ?? ''
                );

                if (cancelled) return;

                const data: StoreProduct = response.data;

                setProduct(data);
                setSelectedVariant(data.variants?.[0] ?? null);
            } catch (error: any) {
                console.error(error);

                if (!cancelled) {
                    await Swal.fire({
                        icon: 'error',
                        title: 'Product not found',
                        text:
                            error.response?.data?.message ||
                            'This product may be unavailable or removed.',
                        confirmButtonColor: '#4f46e5',
                    });
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadProduct();

        return () => {
            cancelled = true;
        };
    }, [slug]);

    const money = (
        value: string | number | null | undefined
    ) => {
        if (
            value === null ||
            value === undefined ||
            value === ''
        ) {
            return '—';
        }

        return `${Number(value).toLocaleString('en-US')} MMK`;
    };

    const handleAddToCart = async () => {
        if (!selectedVariant) {
            await Swal.fire({
                icon: 'warning',
                title: 'Choose a variant',
                text: 'Please select a product option before adding to cart.',
                confirmButtonColor: '#4f46e5',
            });

            return;
        }

        try {
            setAdding(true);

            await addToCart(selectedVariant.id, quantity);

            const result = await Swal.fire({
                icon: 'success',
                title: 'Added to Cart!',
                html: `
                    <p>${product?.name ?? 'Product'} added successfully.</p>
                    <p class="mt-2 text-sm text-gray-500">
                        Quantity: ${quantity}
                    </p>
                `,
                showCancelButton: true,
                confirmButtonText: 'View Cart',
                cancelButtonText: 'Continue Shopping',
                confirmButtonColor: '#4f46e5',
                cancelButtonColor: '#64748b',
            });

            if (result.isConfirmed) {
                window.location.href = '/cart';
            }
        } catch (error: any) {
            console.error(error);

            const message =
                error.response?.data?.message ||
                'Unable to add this product to your cart. Please try again.';

            await Swal.fire({
                icon: 'error',
                title: 'Add to Cart Failed',
                text: message,
                confirmButtonColor: '#4f46e5',
            });
        } finally {
            setAdding(false);
        }
    };

    const images = product?.images ?? [];

    const activeImage = images[selectedImage] ?? images[0];

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

                    <p className="mt-4 text-sm font-medium text-slate-500">
                        Loading product...
                    </p>
                </div>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center bg-slate-50 px-4 text-center">
                <div className="text-6xl">🔍</div>

                <h1 className="mt-5 text-2xl font-black text-slate-900">
                    Product not found
                </h1>

                <p className="mt-2 text-sm text-slate-500">
                    This product may be unavailable or removed.
                </p>

                <Link
                    to="/products"
                    className="mt-5 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                >
                    Back to Products
                </Link>
            </div>
        );
    }

    const hasVariants = product.variants?.length > 0;

    return (
        <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Breadcrumb */}
                <div className="mb-6 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                    <Link
                        to="/products"
                        className="hover:text-indigo-600"
                    >
                        Products
                    </Link>

                    <span>/</span>

                    <span>
                        {product.category?.name ?? 'General'}
                    </span>

                    <span>/</span>

                    <span className="font-semibold text-slate-900">
                        {product.name}
                    </span>
                </div>

                <div className="grid gap-8 lg:grid-cols-2">

                    {/* Product Gallery */}
                    <section>
                        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                            <div className="aspect-square bg-slate-100">
                                {activeImage?.image_url ? (
                                    <img
                                        key={activeImage.id}
                                        src={activeImage.image_url}
                                        alt={
                                            activeImage.alt_text ||
                                            product.name
                                        }
                                        className="h-full w-full object-contain"
                                        onError={(e) => {
                                            e.currentTarget.style.display = 'none';
                                        }}
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-7xl">
                                        📦
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Image Thumbnails */}
                        {images.length > 1 && (
                            <div className="mt-4 flex flex-wrap gap-3">
                                {images.map((image, index) => (
                                    <button
                                        type="button"
                                        key={image.id}
                                        onClick={() =>
                                            setSelectedImage(index)
                                        }
                                        className={`h-20 w-20 overflow-hidden rounded-xl border-2 bg-white transition ${
                                            selectedImage === index
                                                ? 'border-indigo-600 ring-2 ring-indigo-100'
                                                : 'border-slate-200 hover:border-indigo-300'
                                        }`}
                                    >
                                        {image.image_url ? (
                                            <img
                                                src={image.image_url}
                                                alt={
                                                    image.alt_text ||
                                                    product.name
                                                }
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
                                    </button>
                                ))}
                            </div>
                        )}
                    </section>

                    {/* Product Information */}
                    <section className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                        <p className="text-xs font-black uppercase tracking-widest text-indigo-600">
                            {product.brand ||
                                product.category?.name ||
                                'Product'}
                        </p>

                        <h1 className="mt-3 text-3xl font-black leading-tight text-slate-900 sm:text-4xl">
                            {product.name}
                        </h1>

                        {/* Price */}
                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <span className="text-2xl font-black text-indigo-700">
                                {money(selectedVariant?.price)}
                            </span>

                            {selectedVariant?.compare_at_price &&
                                Number(selectedVariant.compare_at_price) >
                                    Number(selectedVariant.price) && (
                                    <span className="text-base text-slate-400 line-through">
                                        {money(
                                            selectedVariant.compare_at_price
                                        )}
                                    </span>
                                )}
                        </div>

                        {/* Description */}
                        <div className="mt-6 border-t border-slate-100 pt-6">
                            <h2 className="text-sm font-black text-slate-900">
                                Product Description
                            </h2>

                            <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-600">
                                {product.description ||
                                    'No description available.'}
                            </p>
                        </div>

                        {/* Variants */}
                        {hasVariants && (
                            <div className="mt-7 border-t border-slate-100 pt-6">
                                <h2 className="text-sm font-black text-slate-900">
                                    Choose an option
                                </h2>

                                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                                    {product.variants.map((variant) => (
                                        <button
                                            type="button"
                                            key={variant.id}
                                            disabled={!variant.is_active}
                                            onClick={() => {
                                                setSelectedVariant(variant);
                                                setQuantity(1);
                                            }}
                                            className={`rounded-xl border p-3 text-left transition ${
                                                selectedVariant?.id === variant.id
                                                    ? 'border-indigo-600 bg-indigo-50 ring-2 ring-indigo-100'
                                                    : 'border-slate-200 hover:border-indigo-300'
                                            } disabled:cursor-not-allowed disabled:opacity-40`}
                                        >
                                            <span className="block text-sm font-bold text-slate-900">
                                                {variant.name || 'Standard'}
                                            </span>

                                            {variant.attributes &&
                                                Object.entries(
                                                    variant.attributes
                                                ).map(([key, value]) => (
                                                    <span
                                                        key={key}
                                                        className="mt-1 block text-xs text-slate-500"
                                                    >
                                                        {key}: {String(value)}
                                                    </span>
                                                ))}

                                            <span className="mt-2 block text-xs font-black text-indigo-700">
                                                {money(variant.price)}
                                            </span>

                                            {selectedVariant?.id === variant.id && (
                                                <span className="mt-2 block text-xs font-bold text-indigo-600">
                                                    ✓ Selected
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Selected Variant Details */}
                        {selectedVariant && (
                            <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                                <div className="flex justify-between gap-3 text-sm">
                                    <span className="text-slate-500">
                                        SKU
                                    </span>

                                    <span className="font-bold text-slate-800">
                                        {selectedVariant.sku}
                                    </span>
                                </div>

                                {selectedVariant.name && (
                                    <div className="mt-3 flex justify-between gap-3 text-sm">
                                        <span className="text-slate-500">
                                            Selected Option
                                        </span>

                                        <span className="font-bold text-slate-800">
                                            {selectedVariant.name}
                                        </span>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Quantity Selector */}
                        <div className="mt-7 border-t border-slate-100 pt-6">
                            <h2 className="text-sm font-black text-slate-900">
                                Quantity
                            </h2>

                            <div className="mt-3 inline-flex items-center overflow-hidden rounded-xl border border-slate-200">
                                <button
                                    type="button"
                                    disabled={quantity <= 1 || adding}
                                    onClick={() =>
                                        setQuantity((previous) =>
                                            Math.max(1, previous - 1)
                                        )
                                    }
                                    className="px-5 py-3 text-lg font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                                >
                                    −
                                </button>

                                <span className="min-w-14 text-center font-bold text-slate-900">
                                    {quantity}
                                </span>

                                <button
                                    type="button"
                                    disabled={quantity >= 99 || adding}
                                    onClick={() =>
                                        setQuantity((previous) =>
                                            Math.min(99, previous + 1)
                                        )
                                    }
                                    className="px-5 py-3 text-lg font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                                >
                                    +
                                </button>
                            </div>
                        </div>

                        {/* Add to Cart */}
                        <div className="mt-7 space-y-3">
                            <button
                                type="button"
                                onClick={handleAddToCart}
                                disabled={
                                    adding ||
                                    !selectedVariant ||
                                    !selectedVariant.is_active
                                }
                                className="flex w-full items-center justify-center gap-3 rounded-xl bg-indigo-600 px-6 py-4 font-bold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {adding ? (
                                    <>
                                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                        Adding to Cart...
                                    </>
                                ) : (
                                    <>
                                        <span className="text-xl">🛒</span>
                                        Add to Cart
                                    </>
                                )}
                            </button>

                            <Link
                                to="/cart"
                                className="flex w-full items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 px-6 py-4 font-bold text-indigo-700 transition hover:bg-indigo-100"
                            >
                                View Shopping Cart
                            </Link>
                        </div>

                        {/* Product Benefits */}
                        <div className="mt-7 grid grid-cols-2 gap-3 border-t border-slate-100 pt-6">
                            <div className="rounded-xl bg-slate-50 p-3">
                                <span className="text-xl">🚚</span>

                                <p className="mt-2 text-xs font-bold text-slate-800">
                                    Delivery Available
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    Fee calculated at checkout
                                </p>
                            </div>

                            <div className="rounded-xl bg-slate-50 p-3">
                                <span className="text-xl">🔒</span>

                                <p className="mt-2 text-xs font-bold text-slate-800">
                                    Secure Ordering
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    Order confirmation required
                                </p>
                            </div>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}

export default ProductDetails;
