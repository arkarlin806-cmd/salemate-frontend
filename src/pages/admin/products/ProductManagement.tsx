
import { useCallback, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import { Link } from 'react-router-dom';

import productService, {
    type Product,
} from '../../../services/productService';

import categoryService, {
    type Category,
} from '../../../services/categoryService';
import {
    useBusinessSettings,
} from '../../../context/BusinessSettingsContext';
const API_URL = (
    import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
).replace(/\/$/, '');


function ProductManagement() {
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);

    const [search, setSearch] = useState('');
    const [categoryId, setCategoryId] = useState<number | ''>('');
    const [status, setStatus] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [loading, setLoading] = useState(true);
    const [view, setView] = useState<'grid' | 'list'>('grid');
    const { formatCurrency } = useBusinessSettings();
    const loadProducts = useCallback(async () => {
        setLoading(true);

        try {
            const response = await productService.getAll({
                search,
                category_id: categoryId,
                status,
                page,
            });

            setProducts(response.data?.data ?? []);
            setLastPage(response.data?.last_page ?? 1);
            setTotal(response.data?.total ?? 0);
        } catch (error) {
            console.error('Product loading failed:', error);

            await Swal.fire({
                icon: 'error',
                title: 'Unable to load products',
                text: 'Please check your connection and login status.',
                confirmButtonColor: '#4f46e5',
            });
        } finally {
            setLoading(false);
        }
    }, [search, categoryId, status, page]);

    const loadCategories = useCallback(async () => {
        try {
            const response = await categoryService.getAll({
                status: 'active',
                page: 1,
            });

            setCategories(response.data?.data ?? []);
        } catch (error) {
            console.error('Category loading failed:', error);
        }
    }, []);

    useEffect(() => {
        void loadCategories();
    }, [loadCategories]);

    useEffect(() => {
        void loadProducts();
    }, [loadProducts]);

    const handleDelete = async (product: Product) => {
        const result = await Swal.fire({
            title: 'Archive Product?',
            html: `
                <div style="text-align:center">
                    <p style="color:#64748b;font-size:14px">
                        You are about to archive
                    </p>
                    <p style="font-weight:700;color:#0f172a;margin-top:6px">
                        ${product.name.replace(/[&<>"']/g, (char) => ({
                            '&': '&amp;',
                            '<': '&lt;',
                            '>': '&gt;',
                            '"': '&quot;',
                            "'": '&#039;',
                        })[char] ?? char)}
                    </p>
                    <p style="color:#94a3b8;font-size:12px;margin-top:8px">
                        This product will be removed from the active catalog.
                    </p>
                </div>
            `,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, Archive',
            cancelButtonText: 'Keep Product',
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#64748b',
            reverseButtons: true,
            customClass: {
                popup: 'rounded-2xl',
                confirmButton: 'rounded-xl px-5 py-3',
                cancelButton: 'rounded-xl px-5 py-3',
            },
        });

        if (!result.isConfirmed) return;

        try {
            await productService.delete(product.id);

            await Swal.fire({
                icon: 'success',
                title: 'Product Archived',
                text: 'The product has been archived successfully.',
                timer: 1600,
                showConfirmButton: false,
            });

            await loadProducts();
        } catch (error) {
            console.error(error);

            await Swal.fire({
                icon: 'error',
                title: 'Archive Failed',
                text: 'Unable to archive this product. Please try again.',
                confirmButtonColor: '#4f46e5',
            });
        }
    };

    // const getProductImage = (product: Product) => {
    //     const primary = Array.isArray(product.primary_image)
    //         ? product.primary_image[0]
    //         : product.primary_image;

    //     const imagePath =
    //         primary?.image_path ??
    //         product.images?.[0]?.image_path;

    //     if (!imagePath) return null;

    //     if (
    //         imagePath.startsWith('http://') ||
    //         imagePath.startsWith('https://')
    //     ) {
    //         return imagePath;
    //     }

    //     return `${API_URL}/storage/${imagePath.replace(/^\/+/, '')}`;
    // };

    const getProductImage = (product: Product): string | null => {
        const image =
            product.images?.find((item) => item.is_primary) ??
            product.images?.[0];
    
        return image?.image_url || null;
    };    

    const stats = useMemo(() => {
        return {
            active: products.filter(
                (product) => product.status === 'active'
            ).length,

            draft: products.filter(
                (product) => product.status === 'draft'
            ).length,

            archived: products.filter(
                (product) => product.status === 'archived'
            ).length,
        };
    }, [products]);

    const getStatusStyle = (productStatus: string) => {
        switch (productStatus) {
            case 'active':
                return 'bg-emerald-50 text-emerald-700 ring-emerald-600/10';

            case 'draft':
                return 'bg-amber-50 text-amber-700 ring-amber-600/10';

            case 'archived':
                return 'bg-slate-100 text-slate-500 ring-slate-500/10';

            default:
                return 'bg-slate-100 text-slate-600 ring-slate-500/10';
        }
    };

    const resetFilters = () => {
        setSearch('');
        setCategoryId('');
        setStatus('');
        setPage(1);
    };

    return (
        <div className="min-h-screen bg-[#f6f7fb] px-4 py-6 sm:px-6 lg:px-8">

            <div className="mx-auto max-w-[1600px] space-y-7">

                {/* ================= HEADER ================= */}

                <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-br from-indigo-700 via-indigo-600 to-violet-700 p-6 text-white shadow-xl shadow-indigo-200/50 sm:p-9">

                    <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/10" />

                    <div className="pointer-events-none absolute -bottom-32 right-1/3 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl" />

                    <div className="relative z-10 flex flex-col justify-between gap-7 lg:flex-row lg:items-center">

                        <div>
                            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold uppercase tracking-widest text-indigo-100 backdrop-blur">
                                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                Catalog Management
                            </div>

                            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                                Product Studio
                            </h1>

                            <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">
                                Manage your product catalog, organize variants,
                                monitor product visibility and keep your
                                storefront up to date.
                            </p>

                            <div className="mt-6 flex flex-wrap items-center gap-3 text-sm text-indigo-100">
                                <span className="rounded-lg bg-white/10 px-3 py-2">
                                    {total.toLocaleString()} Products
                                </span>

                                <span className="rounded-lg bg-white/10 px-3 py-2">
                                    {categories.length} Categories
                                </span>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3">
                            <button
                                type="button"
                                onClick={() => void loadProducts()}
                                className="rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
                            >
                                ↻ Refresh
                            </button>

                            <Link
                                to="/admin/products/create"
                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-extrabold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:bg-indigo-50"
                            >
                                <span className="text-lg">＋</span>
                                Create Product
                            </Link>
                        </div>

                    </div>
                </div>

                {/* ================= STATISTICS ================= */}

                <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

                    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-2xl">
                                📦
                            </div>

                            <span className="text-xs font-bold text-slate-400">
                                CATALOG
                            </span>
                        </div>

                        <p className="mt-5 text-sm font-medium text-slate-500">
                            Total Products
                        </p>

                        <h2 className="mt-1 text-3xl font-black tracking-tight text-slate-900">
                            {total.toLocaleString()}
                        </h2>

                        <p className="mt-2 text-xs text-slate-400">
                            Products matching current filters
                        </p>
                    </div>

                    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-2xl">
                                ✓
                            </div>

                            <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                                LIVE
                            </span>
                        </div>

                        <p className="mt-5 text-sm font-medium text-slate-500">
                            Active Products
                        </p>

                        <h2 className="mt-1 text-3xl font-black tracking-tight text-emerald-600">
                            {stats.active.toLocaleString()}
                        </h2>

                        <p className="mt-2 text-xs text-slate-400">
                            Active products on this page
                        </p>
                    </div>

                    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-2xl">
                                ✎
                            </div>

                            <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold text-amber-700">
                                DRAFT
                            </span>
                        </div>

                        <p className="mt-5 text-sm font-medium text-slate-500">
                            Draft Products
                        </p>

                        <h2 className="mt-1 text-3xl font-black tracking-tight text-amber-600">
                            {stats.draft.toLocaleString()}
                        </h2>

                        <p className="mt-2 text-xs text-slate-400">
                            Products waiting to publish
                        </p>
                    </div>

                    <div className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                        <div className="flex items-center justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-2xl">
                                ◷
                            </div>

                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                                ARCHIVED
                            </span>
                        </div>

                        <p className="mt-5 text-sm font-medium text-slate-500">
                            Archived Products
                        </p>

                        <h2 className="mt-1 text-3xl font-black tracking-tight text-slate-600">
                            {stats.archived.toLocaleString()}
                        </h2>

                        <p className="mt-2 text-xs text-slate-400">
                            Archived products on this page
                        </p>
                    </div>

                </div>

                {/* ================= FILTER TOOLBAR ================= */}

                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">

                    <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-900">
                                Your Products
                            </h2>

                            <p className="mt-1 text-xs text-slate-400">
                                Search, filter and manage your catalog.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-1">
                            <button
                                type="button"
                                onClick={() => setView('grid')}
                                className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                                    view === 'grid'
                                        ? 'bg-white text-indigo-700 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-900'
                                }`}
                            >
                                ▦ Grid
                            </button>

                            <button
                                type="button"
                                onClick={() => setView('list')}
                                className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                                    view === 'list'
                                        ? 'bg-white text-indigo-700 shadow-sm'
                                        : 'text-slate-500 hover:text-slate-900'
                                }`}
                            >
                                ☷ List
                            </button>
                        </div>
                    </div>

                    <div className="grid gap-3 lg:grid-cols-[minmax(250px,1fr)_220px_190px_auto]">

                        <div className="relative">
                            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-400">
                                ⌕
                            </span>

                            <input
                                type="search"
                                value={search}
                                onChange={(event) => {
                                    setSearch(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search name, brand, SKU..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                            />
                        </div>

                        <select
                            value={categoryId}
                            onChange={(event) => {
                                setCategoryId(
                                    event.target.value
                                        ? Number(event.target.value)
                                        : ''
                                );
                                setPage(1);
                            }}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white"
                        >
                            <option value="">All Categories</option>

                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={status}
                            onChange={(event) => {
                                setStatus(event.target.value);
                                setPage(1);
                            }}
                            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white"
                        >
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="draft">Draft</option>
                            <option value="archived">Archived</option>
                        </select>

                        <button
                            type="button"
                            onClick={resetFilters}
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                        >
                            Reset Filters
                        </button>

                    </div>

                </div>

                {/* ================= PRODUCT CONTENT ================= */}

                {loading ? (

                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, index) => (
                            <div
                                key={index}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
                            >
                                <div className="aspect-[4/3] animate-pulse bg-slate-100" />

                                <div className="space-y-3 p-5">
                                    <div className="h-4 w-2/3 animate-pulse rounded bg-slate-100" />
                                    <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
                                    <div className="h-8 w-full animate-pulse rounded bg-slate-100" />
                                </div>
                            </div>
                        ))}
                    </div>

                ) : products.length === 0 ? (

                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-24 text-center">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-indigo-50 text-4xl">
                            📦
                        </div>

                        <h3 className="mt-5 text-xl font-black text-slate-900">
                            No products found
                        </h3>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
                            No products match your current search or filters.
                            Try changing your filters or create a new product.
                        </p>

                        <div className="mt-6 flex flex-wrap justify-center gap-3">
                            <button
                                type="button"
                                onClick={resetFilters}
                                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                            >
                                Clear Filters
                            </button>

                            <Link
                                to="/admin/products/create"
                                className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                            >
                                + Create Product
                            </Link>
                        </div>
                    </div>

                ) : (

                    <div className={
                        view === 'grid'
                            ? 'grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4'
                            : 'space-y-4'
                    }>

                        {products.map((product) => {
                            const firstVariant = product.variants?.[0];
                            const image = getProductImage(product);

                            const variantCount =
                                product.variants_count ??
                                product.variants?.length ??
                                0;

                            return view === 'grid' ? (

                                /* GRID CARD */

                                <article
                                    key={product.id}
                                    className="group overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-100/50"
                                >

                                    <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">

                                        {image ? (
                                            // <img
                                            //     src={image}
                                            //     alt={product.name}
                                            //     loading="lazy"
                                            //     className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                            //     onError={(event) => {
                                            //         event.currentTarget.style.display = 'none';
                                            //     }}
                                            // />
                                            <img
    src={getProductImage(product) || '/placeholder.png'}
    alt={product.name}
    className="h-full w-full object-cover"
/>
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-slate-100 to-indigo-50">
                                                <span className="text-6xl opacity-40">
                                                    📦
                                                </span>
                                            </div>
                                        )}

                                        <div className="absolute left-4 top-4">
                                            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider shadow-sm ring-1 ${getStatusStyle(product.status)}`}>
                                                <span className={`h-1.5 w-1.5 rounded-full ${
                                                    product.status === 'active'
                                                        ? 'bg-emerald-500'
                                                        : product.status === 'draft'
                                                        ? 'bg-amber-500'
                                                        : 'bg-slate-400'
                                                }`} />
                                                {product.status}
                                            </span>
                                        </div>

                                        <div className="absolute right-4 top-4 rounded-lg bg-white/90 px-2.5 py-1.5 text-xs font-bold text-slate-700 shadow-sm backdrop-blur">
                                            {variantCount} Variants
                                        </div>

                                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/50 to-transparent p-4 pt-12 opacity-0 transition group-hover:opacity-100">
                                            <p className="text-xs font-semibold text-white">
                                                {product.brand || 'No brand'}
                                            </p>
                                        </div>

                                    </div>

                                    <div className="p-5">

                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <p className="truncate text-[11px] font-bold uppercase tracking-wider text-indigo-500">
                                                    {product.category?.name || 'Uncategorized'}
                                                </p>

                                                <h3 className="mt-1.5 line-clamp-2 min-h-[48px] text-base font-extrabold leading-6 text-slate-900">
                                                    {product.name}
                                                </h3>
                                            </div>
                                        </div>

                                        <div className="mt-4 flex items-end justify-between border-t border-slate-100 pt-4">
                                            <div>
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                    Starting Price
                                                </p>

                                                <p className="mt-1 text-xl font-black tracking-tight text-slate-900">
                                                {firstVariant
                                                    ? formatCurrency(firstVariant.price)
                                                    : '—'}
                                                    <span className="ml-1 text-xs font-bold text-slate-400">
                                                        MMK
                                                    </span>
                                                </p>
                                            </div>

                                            <div className="text-right">
                                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                    SKU
                                                </p>

                                                <p className="mt-1 max-w-[110px] truncate text-xs font-bold text-slate-600">
                                                    {firstVariant?.sku || 'N/A'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">

                                            <Link
                                                to={`/admin/products/${product.id}/edit`}
                                                className="flex items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-indigo-700"
                                            >
                                                Edit Product
                                                <span className="ml-2">↗</span>
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() => void handleDelete(product)}
                                                title="Archive product"
                                                className="flex h-11 w-11 items-center justify-center rounded-xl border border-red-100 text-red-500 transition hover:bg-red-50 hover:text-red-700"
                                            >
                                                <span className="text-lg">⌫</span>
                                            </button>

                                        </div>

                                    </div>

                                </article>

                            ) : (

                                /* LIST ROW */

                                <article
                                    key={product.id}
                                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md sm:flex-row sm:items-center"
                                >

                                    <div className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:w-28">
                                        {image ? (
                                            <img
                                                src={image}
                                                alt={product.name}
                                                loading="lazy"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-3xl">
                                                📦
                                            </div>
                                        )}
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <h3 className="font-extrabold text-slate-900">
                                                {product.name}
                                            </h3>

                                            <span className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase ${getStatusStyle(product.status)}`}>
                                                {product.status}
                                            </span>
                                        </div>

                                        <p className="mt-1 text-xs text-slate-500">
                                            {product.brand || 'No brand'} · {product.category?.name || 'Uncategorized'}
                                        </p>

                                        <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                                            <span>
                                                SKU: <strong className="text-slate-700">{firstVariant?.sku || 'N/A'}</strong>
                                            </span>

                                            <span>
                                                Variants: <strong className="text-slate-700">{variantCount}</strong>
                                            </span>

                                            <span>
                                                Price:{' '}
                                                <strong className="text-slate-900">
                                                    {firstVariant
                                                        ? formatCurrency(firstVariant.price)
                                                        : '—'}
                                                </strong>
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 gap-2">
                                        <Link
                                            to={`/admin/products/${product.id}/edit`}
                                            className="rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white hover:bg-indigo-700"
                                        >
                                            Edit
                                        </Link>

                                        <button
                                            type="button"
                                            onClick={() => void handleDelete(product)}
                                            className="rounded-xl border border-red-100 px-4 py-3 text-xs font-bold text-red-600 hover:bg-red-50"
                                        >
                                            Archive
                                        </button>
                                    </div>

                                </article>

                            );
                        })}

                    </div>

                )}

                {/* ================= PAGINATION ================= */}

                {!loading && products.length > 0 && (
                    <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center">

                        <div>
                            <p className="text-sm font-bold text-slate-800">
                                Page {page} of {lastPage}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Showing {products.length} products on this page · {total.toLocaleString()} total results
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                disabled={page <= 1}
                                onClick={() => setPage((current) => Math.max(1, current - 1))}
                                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                ← Previous
                            </button>

                            <span className="rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-extrabold text-indigo-700">
                                {page}
                            </span>

                            <button
                                type="button"
                                disabled={page >= lastPage}
                                onClick={() => setPage((current) => Math.min(lastPage, current + 1))}
                                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next →
                            </button>
                        </div>

                    </div>
                )}

            </div>
        </div>
    );
}

export default ProductManagement;
