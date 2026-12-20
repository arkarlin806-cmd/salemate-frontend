
import { useCallback, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
// import inventoryService,{
//     InventoryStock,
//     InventoryWarehouse,
//     InventoryVariant,
//     StockMovement,
//     StockAdjustmentPayload,
// } from '../../services/inventoryService';
import inventoryService from '../../services/inventoryService';

import type {
    InventoryStock,
    InventoryWarehouse,
    InventoryVariant,
    StockMovement,
    StockAdjustmentPayload,
} from '../../services/inventoryService';

type TabType = 'stocks' | 'history';
type StockType = 'stock_in' | 'stock_out' | 'adjustment';

const formatNumber = (value: number) =>
    new Intl.NumberFormat('en-US').format(value);

const formatDate = (value: string) =>
    new Date(value).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

const InventoryManagement = () => {
    const [activeTab, setActiveTab] = useState<TabType>('stocks');

    const [stocks, setStocks] = useState<InventoryStock[]>([]);
    const [movements, setMovements] = useState<StockMovement[]>([]);
    const [warehouses, setWarehouses] = useState<InventoryWarehouse[]>([]);
    const [variants, setVariants] = useState<InventoryVariant[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState('');
    const [warehouseFilter, setWarehouseFilter] = useState<number | ''>('');
    const [stockStatus, setStockStatus] = useState('all');
    const [movementType, setMovementType] = useState('');

    const [stockPage, setStockPage] = useState(1);
    const [historyPage, setHistoryPage] = useState(1);

    const [stockTotal, setStockTotal] = useState(0);
    const [stockLastPage, setStockLastPage] = useState(1);
    const [historyTotal, setHistoryTotal] = useState(0);
    const [historyLastPage, setHistoryLastPage] = useState(1);

    const [modalOpen, setModalOpen] = useState(false);
    const [formType, setFormType] = useState<StockType>('stock_in');

    const [form, setForm] = useState({
        warehouse_id: '',
        product_variant_id: '',
        quantity: '',
        new_quantity: '',
        low_stock_threshold: '5',
        notes: '',
    });

    const [variantSearch, setVariantSearch] = useState('');

    const loadOptions = useCallback(async () => {
        const [warehouseData, variantData] = await Promise.all([
            inventoryService.getWarehouses(),
            inventoryService.getVariants(),
        ]);

        setWarehouses(warehouseData);
        setVariants(variantData);

        const defaultWarehouse = warehouseData.find(
            (warehouse) => warehouse.is_default
        );

        if (defaultWarehouse) {
            setForm((previous) => ({
                ...previous,
                warehouse_id: String(defaultWarehouse.id),
            }));
        }
    }, []);

    const loadStocks = useCallback(async () => {
        const response = await inventoryService.getStocks({
            search: search.trim() || undefined,
            warehouse_id: warehouseFilter,
            stock_status: stockStatus,
            page: stockPage,
            per_page: 15,
        });

        setStocks(response.data);
        setStockTotal(response.total);
        setStockLastPage(response.last_page);
    }, [search, warehouseFilter, stockStatus, stockPage]);

    const loadMovements = useCallback(async () => {
        const response = await inventoryService.getMovements({
            warehouse_id: warehouseFilter,
            type: movementType || undefined,
            page: historyPage,
            per_page: 15,
        });

        setMovements(response.data);
        setHistoryTotal(response.total);
        setHistoryLastPage(response.last_page);
    }, [warehouseFilter, movementType, historyPage]);

    const loadData = useCallback(async () => {
        setLoading(true);

        try {
            await Promise.all([
                loadOptions(),
                loadStocks(),
                loadMovements(),
            ]);
        } catch (error: any) {
            Swal.fire({
                icon: 'error',
                title: 'Unable to load inventory',
                text:
                    error?.response?.data?.message ||
                    'Inventory data ကို ရယူ၍မရပါ။',
            });
        } finally {
            setLoading(false);
        }
    }, [loadOptions, loadStocks, loadMovements]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    useEffect(() => {
        setStockPage(1);
    }, [search, warehouseFilter, stockStatus]);

    useEffect(() => {
        setHistoryPage(1);
    }, [warehouseFilter, movementType]);

    const summary = useMemo(() => {
        return {
            totalQuantity: stocks.reduce(
                (sum, stock) => sum + stock.quantity,
                0
            ),
            totalReserved: stocks.reduce(
                (sum, stock) => sum + stock.reserved_quantity,
                0
            ),
            totalAvailable: stocks.reduce(
                (sum, stock) => sum + stock.available_quantity,
                0
            ),
            lowStock: stocks.filter((stock) => stock.is_low_stock).length,
            outOfStock: stocks.filter(
                (stock) => stock.available_quantity <= 0
            ).length,
        };
    }, [stocks]);

    const filteredVariants = useMemo(() => {
        const keyword = variantSearch.trim().toLowerCase();

        if (!keyword) return variants;

        return variants.filter((variant) => {
            const productName = variant.product?.name?.toLowerCase() || '';
            const variantName = variant.name?.toLowerCase() || '';
            const sku = variant.sku.toLowerCase();

            return (
                productName.includes(keyword) ||
                variantName.includes(keyword) ||
                sku.includes(keyword)
            );
        });
    }, [variants, variantSearch]);

    const openModal = (type: StockType) => {
        setFormType(type);
        setVariantSearch('');

        setForm({
            warehouse_id: form.warehouse_id ||
                (warehouses[0] ? String(warehouses[0].id) : ''),
            product_variant_id: '',
            quantity: '',
            new_quantity: '',
            low_stock_threshold: '5',
            notes: '',
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        if (!saving) {
            setModalOpen(false);
        }
    };

    const submitAdjustment = async (event: React.FormEvent) => {
        event.preventDefault();

        if (!form.warehouse_id || !form.product_variant_id) {
            Swal.fire('Required', 'Warehouse နဲ့ Product ကို ရွေးပေးပါ။', 'warning');
            return;
        }

        const payload: StockAdjustmentPayload = {
            warehouse_id: Number(form.warehouse_id),
            product_variant_id: Number(form.product_variant_id),
            type: formType,
            low_stock_threshold: Number(form.low_stock_threshold),
            notes: form.notes.trim() || undefined,
        };

        if (formType === 'adjustment') {
            if (form.new_quantity === '' || Number(form.new_quantity) < 0) {
                Swal.fire('Invalid quantity', 'Stock အသစ်အရေအတွက် ထည့်ပါ။', 'warning');
                return;
            }

            payload.new_quantity = Number(form.new_quantity);
        } else {
            if (!form.quantity || Number(form.quantity) <= 0) {
                Swal.fire('Invalid quantity', 'အရေအတွက် ၁ ခုထက် မနည်းရပါ။', 'warning');
                return;
            }

            payload.quantity = Number(form.quantity);
        }

        const selectedVariant = variants.find(
            (variant) => variant.id === Number(form.product_variant_id)
        );

        const typeLabel = {
            stock_in: 'Stock In',
            stock_out: 'Stock Out',
            adjustment: 'Stock Adjustment',
        }[formType];

        const confirmation = await Swal.fire({
            icon: 'question',
            title: `${typeLabel} လုပ်မှာ သေချာပါသလား?`,
            text: `${selectedVariant?.product?.name || 'Product'} - ${
                selectedVariant?.sku || ''
            }`,
            showCancelButton: true,
            confirmButtonText: 'Confirm',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#2563eb',
        });

        if (!confirmation.isConfirmed) return;

        setSaving(true);

        try {
            await inventoryService.adjustStock(payload);

            setModalOpen(false);

            await Swal.fire({
                icon: 'success',
                title: 'Stock Updated',
                text: 'Stock အောင်မြင်စွာ ပြင်ဆင်ပြီးပါပြီ။',
                timer: 1500,
                showConfirmButton: false,
            });

            await Promise.all([loadStocks(), loadMovements()]);
        } catch (error: any) {
            const errors = error?.response?.data?.errors;

            const errorText = errors
                ? Object.values(errors).flat().join('\n')
                : error?.response?.data?.message ||
                  'Stock ပြင်ဆင်ရာတွင် Error ဖြစ်နေပါသည်။';

            Swal.fire({
                icon: 'error',
                title: 'Stock Update Failed',
                text: String(errorText),
            });
        } finally {
            setSaving(false);
        }
    };

    const stockTypeLabel = (type: string) => {
        switch (type) {
            case 'stock_in':
                return 'Stock In';
            case 'stock_out':
                return 'Stock Out';
            case 'adjustment':
                return 'Adjustment';
            default:
                return type;
        }
    };

    const pagination = (
        current: number,
        last: number,
        onChange: (page: number) => void
    ) => (
        <div className="flex items-center justify-between gap-3 border-t border-slate-200 px-4 py-4">
            <p className="text-sm text-slate-500">
                Page {current} of {last}
            </p>

            <div className="flex gap-2">
                <button
                    type="button"
                    disabled={current <= 1}
                    onClick={() => onChange(current - 1)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 hover:bg-slate-50"
                >
                    Previous
                </button>

                <button
                    type="button"
                    disabled={current >= last}
                    onClick={() => onChange(current + 1)}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-40 hover:bg-slate-50"
                >
                    Next
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl space-y-6">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-wider text-blue-600">
                            Inventory Control
                        </p>

                        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Inventory Management
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Warehouse Stock, Stock Adjustment နဲ့ History စီမံခန့်ခွဲရန်
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={loadData}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
                    >
                        ↻ Refresh
                    </button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            label: 'Total Stock',
                            value: summary.totalQuantity,
                            description: 'Current page quantity',
                            icon: '📦',
                            color: 'blue',
                        },
                        {
                            label: 'Available Stock',
                            value: summary.totalAvailable,
                            description: 'After reservation',
                            icon: '✅',
                            color: 'emerald',
                        },
                        {
                            label: 'Low Stock Items',
                            value: summary.lowStock,
                            description: 'Current page',
                            icon: '⚠️',
                            color: 'amber',
                        },
                        {
                            label: 'Out of Stock',
                            value: summary.outOfStock,
                            description: 'Current page',
                            icon: '❌',
                            color: 'rose',
                        },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-500">
                                    {item.label}
                                </p>
                                <span className="text-2xl">{item.icon}</span>
                            </div>

                            <p className="mt-3 text-3xl font-bold text-slate-900">
                                {formatNumber(item.value)}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Operations */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <button
                        type="button"
                        onClick={() => openModal('stock_in')}
                        className="rounded-xl bg-emerald-600 px-5 py-4 text-left text-white shadow-sm transition hover:bg-emerald-700"
                    >
                        <span className="text-sm font-medium text-emerald-100">
                            Inventory Operation
                        </span>
                        <span className="mt-1 block text-lg font-bold">
                            + Stock In
                        </span>
                        <span className="mt-1 block text-xs text-emerald-100">
                            ပစ္စည်းအသစ် ထည့်သွင်းရန်
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => openModal('stock_out')}
                        className="rounded-xl bg-rose-600 px-5 py-4 text-left text-white shadow-sm transition hover:bg-rose-700"
                    >
                        <span className="text-sm font-medium text-rose-100">
                            Inventory Operation
                        </span>
                        <span className="mt-1 block text-lg font-bold">
                            − Stock Out
                        </span>
                        <span className="mt-1 block text-xs text-rose-100">
                            ပစ္စည်းလျှော့ရန်
                        </span>
                    </button>

                    <button
                        type="button"
                        onClick={() => openModal('adjustment')}
                        className="rounded-xl bg-indigo-600 px-5 py-4 text-left text-white shadow-sm transition hover:bg-indigo-700"
                    >
                        <span className="text-sm font-medium text-indigo-100">
                            Inventory Operation
                        </span>
                        <span className="mt-1 block text-lg font-bold">
                            ⚙ Adjustment
                        </span>
                        <span className="mt-1 block text-xs text-indigo-100">
                            Physical Stock ပြန်ညှိရန်
                        </span>
                    </button>
                </div>

                {/* Main Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    {/* Tabs */}
                    <div className="flex border-b border-slate-200 px-4">
                        <button
                            type="button"
                            onClick={() => setActiveTab('stocks')}
                            className={`border-b-2 px-4 py-4 text-sm font-semibold ${
                                activeTab === 'stocks'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            Stock Overview
                        </button>

                        <button
                            type="button"
                            onClick={() => setActiveTab('history')}
                            className={`border-b-2 px-4 py-4 text-sm font-semibold ${
                                activeTab === 'history'
                                    ? 'border-blue-600 text-blue-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-800'
                            }`}
                        >
                            Stock History
                        </button>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row">
                        {activeTab === 'stocks' && (
                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search product name or SKU..."
                                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        )}

                        <select
                            value={warehouseFilter}
                            onChange={(event) =>
                                setWarehouseFilter(
                                    event.target.value
                                        ? Number(event.target.value)
                                        : ''
                                )
                            }
                            className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                        >
                            <option value="">All Warehouses</option>
                            {warehouses.map((warehouse) => (
                                <option key={warehouse.id} value={warehouse.id}>
                                    {warehouse.name}
                                </option>
                            ))}
                        </select>

                        {activeTab === 'stocks' ? (
                            <select
                                value={stockStatus}
                                onChange={(event) => setStockStatus(event.target.value)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                            >
                                <option value="all">All Stock</option>
                                <option value="available">Available</option>
                                <option value="low">Low Stock</option>
                                <option value="out">Out of Stock</option>
                            </select>
                        ) : (
                            <select
                                value={movementType}
                                onChange={(event) => setMovementType(event.target.value)}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                            >
                                <option value="">All Operations</option>
                                <option value="stock_in">Stock In</option>
                                <option value="stock_out">Stock Out</option>
                                <option value="adjustment">Adjustment</option>
                            </select>
                        )}
                    </div>

                    {loading ? (
                        <div className="flex min-h-64 items-center justify-center">
                            <div className="text-center">
                                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                                <p className="mt-3 text-sm text-slate-500">
                                    Loading inventory...
                                </p>
                            </div>
                        </div>
                    ) : activeTab === 'stocks' ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">
                                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4">Product</th>
                                            <th className="px-5 py-4">Warehouse</th>
                                            <th className="px-5 py-4 text-center">Total</th>
                                            <th className="px-5 py-4 text-center">Reserved</th>
                                            <th className="px-5 py-4 text-center">Available</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4">Updated</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {stocks.map((stock) => (
                                            <tr key={stock.id} className="hover:bg-slate-50">
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-slate-800">
                                                        {stock.product?.name || 'Unknown Product'}
                                                    </p>
                                                    <p className="mt-1 text-xs text-slate-500">
                                                        {stock.variant?.name || 'Default Variant'}
                                                        {' · '}
                                                        {stock.variant?.sku}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {stock.warehouse?.name}
                                                </td>

                                                <td className="px-5 py-4 text-center font-semibold text-slate-800">
                                                    {formatNumber(stock.quantity)}
                                                </td>

                                                <td className="px-5 py-4 text-center text-amber-600">
                                                    {formatNumber(stock.reserved_quantity)}
                                                </td>

                                                <td className="px-5 py-4 text-center font-bold text-slate-900">
                                                    {formatNumber(stock.available_quantity)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {stock.available_quantity <= 0 ? (
                                                        <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                                                            Out of Stock
                                                        </span>
                                                    ) : stock.is_low_stock ? (
                                                        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                                                            Low Stock
                                                        </span>
                                                    ) : (
                                                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                                            In Stock
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-xs text-slate-500">
                                                    {formatDate(stock.updated_at)}
                                                </td>
                                            </tr>
                                        ))}

                                        {stocks.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="px-5 py-16 text-center">
                                                    <p className="text-lg font-semibold text-slate-700">
                                                        No inventory found
                                                    </p>
                                                    <p className="mt-1 text-sm text-slate-400">
                                                        Stock အသစ်ထည့်ရန် Stock In ကိုနှိပ်ပါ။
                                                    </p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {pagination(stockPage, stockLastPage, setStockPage)}
                            <p className="px-4 pb-3 text-xs text-slate-400">
                                {formatNumber(stockTotal)} stock records
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">
                                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4">Date</th>
                                            <th className="px-5 py-4">Product</th>
                                            <th className="px-5 py-4">Warehouse</th>
                                            <th className="px-5 py-4">Type</th>
                                            <th className="px-5 py-4 text-center">Change</th>
                                            <th className="px-5 py-4 text-center">Before → After</th>
                                            <th className="px-5 py-4">User</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {movements.map((movement) => (
                                            <tr key={movement.id} className="hover:bg-slate-50">
                                                <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500">
                                                    {formatDate(movement.created_at)}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-slate-800">
                                                        {movement.variant?.product?.name || 'Unknown Product'}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {movement.variant?.sku}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {movement.warehouse?.name}
                                                </td>

                                                <td className="px-5 py-4 text-sm font-medium text-slate-700">
                                                    {stockTypeLabel(movement.type)}
                                                </td>

                                                <td className={`px-5 py-4 text-center font-bold ${
                                                    movement.quantity > 0
                                                        ? 'text-emerald-600'
                                                        : movement.quantity < 0
                                                            ? 'text-rose-600'
                                                            : 'text-slate-600'
                                                }`}>
                                                    {movement.quantity > 0 ? '+' : ''}
                                                    {formatNumber(movement.quantity)}
                                                </td>

                                                <td className="px-5 py-4 text-center text-sm text-slate-600">
                                                    {formatNumber(movement.quantity_before)}
                                                    {' → '}
                                                    {formatNumber(movement.quantity_after)}
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {movement.user?.name || 'System'}
                                                </td>
                                            </tr>
                                        ))}

                                        {movements.length === 0 && (
                                            <tr>
                                                <td colSpan={7} className="px-5 py-16 text-center text-slate-400">
                                                    No stock movement history found.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {pagination(historyPage, historyLastPage, setHistoryPage)}
                            <p className="px-4 pb-3 text-xs text-slate-400">
                                {formatNumber(historyTotal)} movement records
                            </p>
                        </>
                    )}
                </div>

                {/* Stock Modal */}
                {modalOpen && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4"
                        onMouseDown={(event) => {
                            if (event.target === event.currentTarget) closeModal();
                        }}
                    >
                        <div className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl">
                            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        {formType === 'stock_in'
                                            ? 'Stock In'
                                            : formType === 'stock_out'
                                                ? 'Stock Out'
                                                : 'Stock Adjustment'}
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-500">
                                        Inventory အရေအတွက် ပြင်ဆင်ရန်
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-lg px-3 py-2 text-slate-500 hover:bg-slate-100"
                                >
                                    ✕
                                </button>
                            </div>

                            <form onSubmit={submitAdjustment} className="space-y-5 p-6">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Warehouse *
                                    </label>

                                    <select
                                        required
                                        value={form.warehouse_id}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                warehouse_id: event.target.value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Select warehouse</option>
                                        {warehouses.map((warehouse) => (
                                            <option key={warehouse.id} value={warehouse.id}>
                                                {warehouse.name}
                                                {warehouse.is_default ? ' (Default)' : ''}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Search Product / SKU
                                    </label>

                                    <input
                                        value={variantSearch}
                                        onChange={(event) => setVariantSearch(event.target.value)}
                                        placeholder="Search product or SKU..."
                                        className="mb-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />

                                    <select
                                        required
                                        value={form.product_variant_id}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                product_variant_id: event.target.value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    >
                                        <option value="">Select product variant</option>

                                        {filteredVariants.map((variant) => (
                                            <option key={variant.id} value={variant.id}>
                                                {variant.product?.name || 'Product'}
                                                {' — '}
                                                {variant.name || 'Default'}
                                                {' — '}
                                                {variant.sku}
                                            </option>
                                        ))}
                                    </select>

                                    {filteredVariants.length === 0 && (
                                        <p className="mt-2 text-xs text-rose-500">
                                            Product Variant မတွေ့ပါ။ Active Variant ရှိမရှိ စစ်ပါ။
                                        </p>
                                    )}
                                </div>

                                {formType === 'adjustment' ? (
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            New Physical Quantity *
                                        </label>

                                        <input
                                            type="number"
                                            min="0"
                                            max="1000000"
                                            required
                                            value={form.new_quantity}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    new_quantity: event.target.value,
                                                })
                                            }
                                            placeholder="Enter actual physical stock"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                        />
                                        <p className="mt-1 text-xs text-slate-400">
                                            ဂိုဒေါင်မှာ အမှန်တကယ် ရှိနေတဲ့ အရေအတွက်ကို ထည့်ပါ။
                                        </p>
                                    </div>
                                ) : (
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Quantity *
                                        </label>

                                        <input
                                            type="number"
                                            min="1"
                                            max="1000000"
                                            required
                                            value={form.quantity}
                                            onChange={(event) =>
                                                setForm({
                                                    ...form,
                                                    quantity: event.target.value,
                                                })
                                            }
                                            placeholder="Enter quantity"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Low Stock Alert Threshold
                                    </label>

                                    <input
                                        type="number"
                                        min="0"
                                        value={form.low_stock_threshold}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                low_stock_threshold: event.target.value,
                                            })
                                        }
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Notes / Reason
                                    </label>

                                    <textarea
                                        rows={3}
                                        value={form.notes}
                                        onChange={(event) =>
                                            setForm({
                                                ...form,
                                                notes: event.target.value,
                                            })
                                        }
                                        placeholder="Enter reason for this stock operation..."
                                        className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500"
                                    />
                                </div>

                                <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        disabled={saving}
                                        className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                                    >
                                        Cancel
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={saving || warehouses.length === 0 || variants.length === 0}
                                        className="rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {saving ? 'Saving...' : 'Save Stock'}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default InventoryManagement;
