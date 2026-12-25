
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import storefrontService, {
    type StoreProduct,
    type StoreFilters,
} from '../../services/storefrontService';

// const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';

const initialFilters: StoreFilters = {
    categories: [],
    brands: [],
};

function Products() {
    const [products, setProducts] = useState<StoreProduct[]>([]);
    const [filters, setFilters] = useState<StoreFilters>(initialFilters);

    const [searchInput, setSearchInput] = useState('');
    const [search, setSearch] = useState('');
    const [categoryId, setCategoryId] = useState('');
    const [brand, setBrand] = useState('');
    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');
    const [sort, setSort] = useState('newest');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [from, setFrom] = useState<number | null>(null);
    const [to, setTo] = useState<number | null>(null);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [mobileFilters, setMobileFilters] = useState(false);

    const loadProducts = useCallback(async () => {
        setLoading(true);
        setError('');

        try {
            const response = await storefrontService.getProducts({
                search,
                category_id: categoryId,
                brand,
                min_price: minPrice,
                max_price: maxPrice,
                sort,
                page,
                per_page: 12,
            });

            setProducts(response.data.data ?? []);
            setFilters(response.filters ?? initialFilters);
            setLastPage(response.data.last_page ?? 1);
            setTotal(response.data.total ?? 0);
            setFrom(response.data.from ?? null);
            setTo(response.data.to ?? null);
        } catch (err) {
            console.error('Products loading error:', err);
            setError('ပစ္စည်းများကို ရယူ၍မရပါ။ ခဏနေ ပြန်လည်ကြိုးစားပေးပါ။');
        } finally {
            setLoading(false);
        }
    }, [search, categoryId, brand, minPrice, maxPrice, sort, page]);

    useEffect(() => {
        void loadProducts();
    }, [loadProducts]);

    const submitSearch = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPage(1);
        setSearch(searchInput.trim());
    };

    const resetFilters = () => {
        setSearchInput('');
        setSearch('');
        setCategoryId('');
        setBrand('');
        setMinPrice('');
        setMaxPrice('');
        setSort('newest');
        setPage(1);
    };
    const getImage = (product: StoreProduct): string | null => {
        const image =
            product.images?.find((item) => item.is_primary) ??
            product.images?.[0];
    
        return image?.image_url || null;
    };
    // const getImage = (product: StoreProduct): string | null => {
    //     const image =
    //         product.images?.find((item) => item.is_primary) ??
    //         product.images?.[0];

    //     if (!image?.image_path) return null;

    //     if (/^https?:\/\//i.test(image.image_path)) {
    //         return image.image_path;
    //     }

    //     return `${API_URL}/storage/${image.image_path.replace(/^\/+/, '')}`;
    // };

    const money = (value: number | string | null | undefined) => {
        if (value === null || value === undefined || value === '') {
            return 'ဈေးနှုန်း မသတ်မှတ်ရသေးပါ';
        }

        return `${Number(value).toLocaleString('en-US')} MMK`;
    };

    const hasActiveFilters = Boolean(
        search || categoryId || brand || minPrice || maxPrice
    );

    return (
        <div className="min-h-screen bg-[#f8f9fc] text-slate-900">

           

            <main>
                
                {/* Hero Banner */}
                <section className="relative isolate overflow-hidden bg-[#100d25]">
                    <div className="absolute -right-32 -top-40 h-[500px] w-[500px] rounded-full bg-violet-600/25 blur-[100px]" />
                    <div className="absolute -bottom-40 left-0 h-[450px] w-[450px] rounded-full bg-indigo-500/20 blur-[100px]" />

                    <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-10 sm:px-8 sm:py-10 lg:grid-cols-[1.1fr_0.9fr] lg:py-14">

                        <div>
                            <div className="inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-400/10 px-4 py-2 text-xs font-bold text-violet-200">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                                DISCOVER YOUR NEXT FAVORITE
                            </div>

                            <h2 className="mt-8 max-w-2xl text-2xl font-black leading-[1.12] tracking-tight text-white sm:text-3xl xl:text-5xl">
                                Shopping made
                                <span className="mt-2 block bg-gradient-to-r from-violet-300 via-fuchsia-300 to-indigo-300 bg-clip-text text-transparent">
                                    more exciting.
                                </span>
                            </h2>

                            <p className="mt-7 max-w-lg text-sm leading-7 text-slate-300 sm:text-base">
                                သင်နှစ်သက်တဲ့ ပစ္စည်းတွေကို တစ်နေရာတည်းမှာ
                                ရှာဖွေပြီး အဆင်ပြေစွာ ဝယ်ယူလိုက်ပါ။
                                သင့်အတွက် အကောင်းဆုံး Shopping Experience ကို
                                SaleMate နဲ့ စတင်လိုက်ပါ။
                            </p>

                            <form
                                onSubmit={submitSearch}
                                className="mt-9 flex max-w-xl flex-col gap-2 rounded-2xl border border-white/10 bg-white p-2 shadow-2xl sm:flex-row"
                            >
                                <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
                                    <span className="text-xl text-violet-600">⌕</span>
                                    <input
                                        value={searchInput}
                                        onChange={(e) => setSearchInput(e.target.value)}
                                        placeholder="ဘာပစ္စည်း ရှာချင်ပါသလဲ?"
                                        className="w-full py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-8 py-3.5 text-sm font-black text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-violet-300"
                                >
                                    Explore Products →
                                </button>
                            </form>

                            <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3 text-xs font-semibold text-slate-300">
                                <span>✓ Quality Products</span>
                                <span>✓ Flexible Payment</span>
                                <span>✓ Convenient Delivery</span>
                            </div>
                        </div>

                        {/* Visual Showcase */}
                        <div className="relative mx-auto w-full max-w-lg">
                            <div className="absolute inset-0 rounded-[3rem] bg-gradient-to-br from-violet-500/30 to-indigo-500/20 blur-3xl" />

                            <div className="relative rounded-[2rem] border border-white/10 bg-white/[0.07] p-3 shadow-2xl backdrop-blur-xl">

                                <div className="relative flex min-h-[370px] flex-col justify-between overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-[#7760db] via-[#6651c5] to-[#302568] p-7 sm:min-h-[430px] sm:p-9">

                                    <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/10" />
                                    <div className="absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/10" />
                                    <div className="absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-fuchsia-400/20 blur-2xl" />

                                    <div className="relative">
                                        <span className="text-xs font-black uppercase tracking-[0.3em] text-violet-200">
                                            SALEMATE COLLECTION
                                        </span>

                                        <h3 className="mt-5 max-w-xs text-4xl font-black leading-tight text-white sm:text-5xl">
                                            Find Your
                                            <span className="block text-violet-200">
                                                Something.
                                            </span>
                                        </h3>

                                        <p className="mt-4 max-w-xs text-sm leading-7 text-white/70">
                                            A little discovery can make your day better.
                                        </p>
                                    </div>

                                    <div className="relative flex items-end justify-between">
                                        <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white/20 bg-white/10 text-6xl shadow-xl backdrop-blur-md sm:h-36 sm:w-36 sm:text-7xl">
                                            🛍️
                                        </div>

                                        <div className="mb-2 flex h-20 w-20 items-center justify-center rounded-3xl border border-white/20 bg-white/10 text-4xl shadow-xl backdrop-blur-md">
                                            ✨
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute -bottom-5 -left-3 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-xl sm:-left-8">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                                        ✓
                                    </div>
                                    <div>
                                        <p className="text-sm font-black text-slate-900">
                                            Easy Shopping
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Simple & convenient
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute -right-2 top-12 rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-xl backdrop-blur-xl sm:-right-5">
                                <span className="text-xl">💜</span>
                                <span className="ml-2 text-xs font-bold">Shop with joy</span>
                            </div>
                        </div>
                    </div>
                </section>


                {/* Benefits */}
                <section id="shop-benefits" className="border-b border-slate-200 bg-white">
                    <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 px-5 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
                        {[
                            { icon: '🚚', title: 'Delivery Service', desc: 'အဆင်ပြေတဲ့ ပို့ဆောင်မှု' },
                            { icon: '💳', title: 'Flexible Payment', desc: 'ငွေပေးချေမှု ရွေးချယ်နိုင်' },
                            { icon: '🛍️', title: 'Easy Shopping', desc: 'လွယ်ကူတဲ့ Shopping' },
                            { icon: '💬', title: 'Customer Support', desc: 'Customer Support' },
                        ].map((item) => (
                            <div key={item.title} className="flex items-center gap-3">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-xl">
                                    {item.icon}
                                </div>
                                <div>
                                    <p className="text-xs font-black text-slate-800 sm:text-sm">{item.title}</p>
                                    <p className="mt-1 text-[10px] text-slate-400 sm:text-xs">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>


                {/* Products */}
                <section className="relative overflow-hidden bg-[#f8f7fc]">
                    <div className="absolute -right-40 top-10 h-96 w-96 rounded-full bg-violet-100/60 blur-3xl" />

                    <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-10 lg:px-8">

                        {/* Section Heading */}
                        <div className="mb-10 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                            <div>
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-100 bg-white px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] text-violet-600 shadow-sm">
                                    ✦ Curated For You
                                </div>

                                <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-3xl">
                                    Explore Our
                                    <span className="text-violet-600"> Collection.</span>
                                </h2>

                                <p className="mt-2 max-w-lg text-sm leading-7 text-slate-500">
                                    သင်နှစ်သက်ရာ ပစ္စည်းများကို ရှာဖွေပြီး
                                    သင့်အတွက် အကောင်းဆုံးကို ရွေးချယ်လိုက်ပါ။
                                </p>
                            </div>

                            <div className="flex items-center gap-3 rounded-2xl border border-white bg-white px-5 py-2 shadow-sm">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-xl">
                                    🛍️
                                </div>
                                <div>
                                    <p className="text-2xl font-black text-slate-900">
                                        {total.toLocaleString()}
                                    </p>
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Available Products
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Filter Panel */}
                        <div className="mb-7 overflow-hidden rounded-[1.75rem] border border-slate-200/70 bg-white shadow-[0_12px_40px_rgba(30,20,70,0.05)]">

                            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-2 sm:px-7">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-lg text-white shadow-lg shadow-violet-200">
                                        ⚙
                                    </div>
                                    <div>
                                        <h3 className="font-black text-slate-900">
                                            Find Your Product
                                        </h3>
                                        <p className="mt-1 text-xs text-slate-400">
                                            Refine your shopping experience
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="rounded-xl bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-500 transition hover:bg-rose-100"
                                >
                                    ↻ Reset Filters
                                </button>
                            </div>

                            {/* Desktop Filters */}
                            <div className="hidden grid-cols-12 gap-4 p-6 lg:grid">

                                <div className="col-span-3">
                                    <label className="mb-2 block text-xs font-bold text-slate-500">
                                        CATEGORY
                                    </label>
                                    <select
                                        value={categoryId}
                                        onChange={(e) => {
                                            setCategoryId(e.target.value);
                                            setPage(1);
                                        }}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                                    >
                                        <option value="">All Categories</option>
                                        {filters.categories.map((category) => (
                                            <option key={category.id} value={category.id}>
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-span-2">
                                    <label className="mb-2 block text-xs font-bold text-slate-500">
                                        BRAND
                                    </label>
                                    <select
                                        value={brand}
                                        onChange={(e) => {
                                            setBrand(e.target.value);
                                            setPage(1);
                                        }}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                                    >
                                        <option value="">All Brands</option>
                                        {filters.brands.map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="col-span-2">
                                    <label className="mb-2 block text-xs font-bold text-slate-500">
                                        MIN PRICE
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={minPrice}
                                        onChange={(e) => {
                                            setMinPrice(e.target.value);
                                            setPage(1);
                                        }}
                                        placeholder="Min MMK"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                                    />
                                </div>

                                <div className="col-span-2">
                                    <label className="mb-2 block text-xs font-bold text-slate-500">
                                        MAX PRICE
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        value={maxPrice}
                                        onChange={(e) => {
                                            setMaxPrice(e.target.value);
                                            setPage(1);
                                        }}
                                        placeholder="Max MMK"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3.5 text-sm outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                                    />
                                </div>

                                <div className="col-span-3">
                                    <label className="mb-2 block text-xs font-bold text-slate-500">
                                        SORT BY
                                    </label>
                                    <select
                                        value={sort}
                                        onChange={(e) => {
                                            setSort(e.target.value);
                                            setPage(1);
                                        }}
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3.5 text-sm font-semibold outline-none transition focus:border-violet-500 focus:bg-white focus:ring-4 focus:ring-violet-100"
                                    >
                                        <option value="newest">Newest First</option>
                                        <option value="oldest">Oldest First</option>
                                        <option value="price_low">Price: Low to High</option>
                                        <option value="price_high">Price: High to Low</option>
                                        <option value="name_asc">Name: A to Z</option>
                                        <option value="name_desc">Name: Z to A</option>
                                    </select>
                                </div>
                            </div>

                            {/* Mobile Filter */}
                            <div className="p-4 lg:hidden">
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setMobileFilters(!mobileFilters)}
                                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-violet-100 bg-violet-50 px-3 py-3.5 text-sm font-bold text-violet-700"
                                    >
                                        ⚙ Filters
                                        <span className="rounded-full bg-violet-600 px-2 py-0.5 text-[10px] text-white">
                                            {[
                                                search,
                                                categoryId,
                                                brand,
                                                minPrice,
                                                maxPrice,
                                            ].filter(Boolean).length}
                                        </span>
                                        {mobileFilters ? '−' : '+'}
                                    </button>

                                    <select
                                        value={sort}
                                        onChange={(e) => {
                                            setSort(e.target.value);
                                            setPage(1);
                                        }}
                                        className="max-w-[175px] rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 outline-none"
                                    >
                                        <option value="newest">Newest</option>
                                        <option value="oldest">Oldest</option>
                                        <option value="price_low">Price ↑</option>
                                        <option value="price_high">Price ↓</option>
                                        <option value="name_asc">A - Z</option>
                                        <option value="name_desc">Z - A</option>
                                    </select>
                                </div>

                                {mobileFilters && (
                                    <div className="mt-5 grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="mb-2 block text-xs font-bold text-slate-500">
                                                CATEGORY
                                            </label>
                                            <select
                                                value={categoryId}
                                                onChange={(e) => {
                                                    setCategoryId(e.target.value);
                                                    setPage(1);
                                                }}
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs outline-none focus:border-violet-500"
                                            >
                                                <option value="">All Categories</option>
                                                {filters.categories.map((category) => (
                                                    <option key={category.id} value={category.id}>
                                                        {category.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs font-bold text-slate-500">
                                                BRAND
                                            </label>
                                            <select
                                                value={brand}
                                                onChange={(e) => {
                                                    setBrand(e.target.value);
                                                    setPage(1);
                                                }}
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs outline-none focus:border-violet-500"
                                            >
                                                <option value="">All Brands</option>
                                                {filters.brands.map((item) => (
                                                    <option key={item} value={item}>
                                                        {item}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs font-bold text-slate-500">
                                                MIN PRICE
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={minPrice}
                                                onChange={(e) => {
                                                    setMinPrice(e.target.value);
                                                    setPage(1);
                                                }}
                                                placeholder="Min MMK"
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs outline-none focus:border-violet-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-xs font-bold text-slate-500">
                                                MAX PRICE
                                            </label>
                                            <input
                                                type="number"
                                                min="0"
                                                value={maxPrice}
                                                onChange={(e) => {
                                                    setMaxPrice(e.target.value);
                                                    setPage(1);
                                                }}
                                                placeholder="Max MMK"
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-xs outline-none focus:border-violet-500"
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setMobileFilters(false)}
                                            className="col-span-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 py-3.5 text-sm font-black text-white shadow-lg shadow-violet-100"
                                        >
                                            Show {total.toLocaleString()} Products →
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Active Filters */}
                        {hasActiveFilters && (
                            <div className="mb-7 flex flex-wrap items-center gap-2">
                                <span className="mr-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                                    Active Filters
                                </span>

                                {search && (
                                    <span className="rounded-full border border-violet-100 bg-white px-3 py-1.5 text-xs font-bold text-violet-700">
                                        Search: {search}
                                    </span>
                                )}

                                {categoryId && (
                                    <span className="rounded-full border border-violet-100 bg-white px-3 py-1.5 text-xs font-bold text-violet-700">
                                        Category
                                    </span>
                                )}

                                {brand && (
                                    <span className="rounded-full border border-violet-100 bg-white px-3 py-1.5 text-xs font-bold text-violet-700">
                                        {brand}
                                    </span>
                                )}

                                {(minPrice || maxPrice) && (
                                    <span className="rounded-full border border-violet-100 bg-white px-3 py-1.5 text-xs font-bold text-violet-700">
                                        Price Range
                                    </span>
                                )}

                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="px-2 text-xs font-bold text-rose-500 hover:text-rose-700"
                                >
                                    Clear all ✕
                                </button>
                            </div>
                        )}

                        
                        {/* Error */}
                        {error && (
                            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
                                {error}
                                <button
                                    type="button"
                                    onClick={() => void loadProducts()}
                                    className="ml-3 font-bold underline"
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {/* Loading */}
                        {loading ? (
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 xl:grid-cols-4">
                                {Array.from({ length: 8 }).map((_, index) => (
                                    <div
                                        key={index}
                                        className="overflow-hidden rounded-[1.5rem] border border-slate-100 bg-white"
                                    >
                                        <div className="aspect-[4/4.5] animate-pulse bg-slate-200" />
                                        <div className="space-y-3 p-4">
                                            <div className="h-3 w-1/3 animate-pulse rounded bg-slate-200" />
                                            <div className="h-4 w-4/5 animate-pulse rounded bg-slate-200" />
                                            <div className="h-6 w-1/2 animate-pulse rounded bg-slate-200" />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : !error && products.length === 0 ? (
                            <div className="rounded-[2rem] border border-dashed border-violet-200 bg-white px-5 py-24 text-center">
                                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-50 text-4xl">
                                    🛍️
                                </div>
                                <h3 className="mt-6 text-2xl font-black text-slate-900">
                                    ပစ္စည်းမတွေ့ရှိပါ
                                </h3>
                                <p className="mt-3 text-sm text-slate-500">
                                    အခြား Keyword သို့မဟုတ် Filter ပြောင်းလဲရှာဖွေကြည့်ပါ။
                                </p>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="mt-7 rounded-xl bg-violet-600 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-700"
                                >
                                    Reset Filters
                                </button>
                            </div>
                        ) : !error ? (
                            <>
                                {/* Product Cards */}
                                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 xl:grid-cols-4">
                                    {products.map((product) => {
                                        const image = getImage(product);

                                        const primaryImage = product.images?.find(
                                            (item) => item.is_primary
                                        );

                                        return (
                                            <Link
                                                key={product.id}
                                                to={`/products/${product.slug}`}
                                                className="group relative overflow-hidden rounded-[1.5rem] border border-slate-100 bg-white shadow-[0_5px_25px_rgba(30,20,70,0.04)] transition-all duration-500 hover:-translate-y-2 hover:border-violet-200 hover:shadow-[0_20px_50px_rgba(109,40,217,0.13)] sm:rounded-[1.75rem]"
                                            >
                                                {/* Image */}
                                                <div className="relative aspect-[4/4.5] overflow-hidden bg-gradient-to-br from-violet-50 to-slate-100">

                                                    {image ? (
                                                        <img
                                                            src={image}
                                                            alt={primaryImage?.alt_text || product.name}
                                                            loading="lazy"
                                                            className="h-full w-full object-cover transition duration-700 ease-out group-hover:scale-110"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center text-6xl">
                                                            📦
                                                        </div>
                                                    )}

                                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/30 via-transparent to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />

                                                    {/* Brand */}
                                                    {product.brand && (
                                                        <span className="absolute left-3 top-3 max-w-[80%] truncate rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[9px] font-black uppercase tracking-wider text-slate-700 shadow-sm backdrop-blur-md sm:text-[10px]">
                                                            {product.brand}
                                                        </span>
                                                    )}

                                                    {/* Variant Badge */}
                                                    <span className="absolute right-3 top-3 rounded-full border border-white/70 bg-white/90 px-2.5 py-1.5 text-[9px] font-bold text-slate-700 shadow-sm backdrop-blur-md">
                                                        {product.variants?.length ?? 0} Options
                                                    </span>

                                                    {/* Hover View */}
                                                    <div className="absolute bottom-3 left-3 right-3 translate-y-5 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                                                        <div className="rounded-xl bg-white/95 py-3 text-center text-xs font-black text-violet-700 shadow-xl backdrop-blur-md">
                                                            EXPLORE PRODUCT →
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Product Info */}
                                                <div className="p-3.5 sm:p-5">

                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="truncate text-[9px] font-black uppercase tracking-[0.13em] text-violet-600 sm:text-[10px]">
                                                            {product.category?.name || 'Collection'}
                                                        </p>

                                                        <span className="shrink-0 text-[10px] text-amber-500">
                                                            ✦ ✦ ✦
                                                        </span>
                                                    </div>

                                                    <h3 className="mt-1 line-clamp-1 min-h-8 text-sm font-extrabold leading-5 text-slate-800 transition group-hover:text-violet-700 sm:text-base sm:leading-6">
                                                        {product.name}
                                                    </h3>

                                                    <div className="mt-1 border-t border-slate-100 pt-3">
                                                        <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                                                            Starting from
                                                        </p>

                                                        <p className="mt-1 text-xs font-black tracking-tight text-slate-950 sm:text-sm">
                                                            {money(product.min_price)}
                                                        </p>

                                                        {Number(product.max_price) > Number(product.min_price) && (
                                                            <p className="mt-1 text-[10px] text-slate-400">
                                                                Up to {money(product.max_price)}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <div className="mt-2 flex items-center justify-between rounded-xl bg-[#f5f1ff] px-3 py-3 transition-all duration-300 group-hover:bg-gradient-to-r group-hover:from-violet-600 group-hover:to-indigo-600">
                                                        <span className="text-[10px] font-black text-violet-700 transition group-hover:text-white sm:text-xs">
                                                            View Details
                                                        </span>

                                                        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-sm font-black text-violet-600 transition group-hover:translate-x-1">
                                                            →
                                                        </span>
                                                    </div>
                                                </div>
                                            </Link>
                                        );
                                    })}
                                </div>

                                {/* Pagination */}
                                <div className="mt-12 flex flex-col items-center justify-between gap-5 rounded-[1.5rem] border border-white bg-white p-5 shadow-sm sm:flex-row">

                                    <p className="text-xs text-slate-500 sm:text-sm">
                                        Showing <strong className="text-slate-900">{from ?? 0}–{to ?? 0}</strong> of{' '}
                                        <strong className="text-slate-900">{total.toLocaleString()}</strong> products
                                    </p>

                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            disabled={page <= 1}
                                            onClick={() => setPage((current) => current - 1)}
                                            className="rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600 transition hover:border-violet-300 hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            ← Previous
                                        </button>

                                        <span className="min-w-16 text-center text-sm font-black text-slate-900">
                                            {page} / {lastPage}
                                        </span>

                                        <button
                                            type="button"
                                            disabled={page >= lastPage}
                                            onClick={() => setPage((current) => current + 1)}
                                            className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-violet-300 disabled:cursor-not-allowed disabled:opacity-40"
                                        >
                                            Next →
                                        </button>
                                    </div>
                                </div>
                            </>
                        ) : null}
                    </div>
                </section>



            </main>

           
        </div>
    );
}

export default Products;
