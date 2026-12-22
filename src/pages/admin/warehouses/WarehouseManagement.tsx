
import { useCallback, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import type {
    Warehouse,
    WarehousePayload,
} from '../../../services/warehouseService';

import warehouseService from '../../../services/warehouseService';

interface FormData {
    name: string;
    code: string;
    phone: string;
    region: string;
    township: string;
    address: string;
    is_default: boolean;
    is_active: boolean;
}

const initialForm: FormData = {
    name: '',
    code: '',
    phone: '',
    region: '',
    township: '',
    address: '',
    is_default: false,
    is_active: true,
};

const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10';

const WarehouseManagement = () => {
    const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingWarehouse, setEditingWarehouse] =
        useState<Warehouse | null>(null);

    const [form, setForm] = useState<FormData>(initialForm);

    const loadWarehouses = useCallback(async () => {
        try {
            setLoading(true);

            const result = await warehouseService.getAll(page);

            setWarehouses(result.data ?? []);
            setLastPage(result.last_page ?? 1);
            setTotal(result.total ?? 0);
        } catch (error: any) {
            console.error('Warehouse loading error:', error);

            Swal.fire({
                icon: 'error',
                title: 'Loading Failed',
                text:
                    error.response?.data?.message ||
                    'Warehouse data ကို ရယူ၍မရပါ။',
            });
        } finally {
            setLoading(false);
        }
    }, [page]);

    useEffect(() => {
        loadWarehouses();
    }, [loadWarehouses]);

    const filteredWarehouses = useMemo(() => {
        const keyword = search.trim().toLowerCase();

        if (!keyword) return warehouses;

        return warehouses.filter((warehouse) =>
            [
                warehouse.name,
                warehouse.code,
                warehouse.phone,
                warehouse.region,
                warehouse.township,
            ]
                .filter(Boolean)
                .some((value) =>
                    String(value).toLowerCase().includes(keyword)
                )
        );
    }, [warehouses, search]);

    const openCreateModal = () => {
        setEditingWarehouse(null);
        setForm(initialForm);
        setModalOpen(true);
    };

    const openEditModal = (warehouse: Warehouse) => {
        setEditingWarehouse(warehouse);

        setForm({
            name: warehouse.name,
            code: warehouse.code,
            phone: warehouse.phone ?? '',
            region: warehouse.region ?? '',
            township: warehouse.township ?? '',
            address: warehouse.address ?? '',
            is_default: warehouse.is_default,
            is_active: warehouse.is_active,
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingWarehouse(null);
        setForm(initialForm);
    };

    const updateField = (
        field: keyof FormData,
        value: string | boolean
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!form.name.trim() || !form.code.trim()) {
            Swal.fire({
                icon: 'warning',
                title: 'Required Fields',
                text: 'Warehouse Name နဲ့ Code ဖြည့်ပေးပါ။',
            });

            return;
        }

        const payload: WarehousePayload = {
            name: form.name.trim(),
            code: form.code.trim().toUpperCase(),
            phone: form.phone.trim() || null,
            region: form.region.trim() || null,
            township: form.township.trim() || null,
            address: form.address.trim() || null,
            is_default: form.is_default,
            is_active: form.is_active,
        };

        try {
            setSaving(true);

            if (editingWarehouse) {
                await warehouseService.update(
                    editingWarehouse.id,
                    payload
                );
            } else {
                await warehouseService.create(payload);
            }

            setModalOpen(false);
            setEditingWarehouse(null);
            setForm(initialForm);

            await loadWarehouses();

            await Swal.fire({
                icon: 'success',
                title: 'Success',
                text: editingWarehouse
                    ? 'Warehouse updated successfully.'
                    : 'Warehouse created successfully.',
                timer: 1800,
                showConfirmButton: false,
            });
        } catch (error: any) {
            console.error('Warehouse save error:', error);

            const validationErrors = error.response?.data?.errors;
            const firstError = validationErrors
                ? Object.values(validationErrors).flat()[0]
                : null;

            Swal.fire({
                icon: 'error',
                title: 'Save Failed',
                text:
                    String(firstError || error.response?.data?.message || 'Warehouse ကို သိမ်းဆည်း၍မရပါ။'),
            });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (warehouse: Warehouse) => {
        const result = await Swal.fire({
            title: 'Delete Warehouse?',
            text: `${warehouse.name} ကို ဖျက်မှာ သေချာပါသလား။`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, Delete',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#dc2626',
            reverseButtons: true,
        });

        if (!result.isConfirmed) return;

        try {
            await warehouseService.delete(warehouse.id);

            if (warehouses.length === 1 && page > 1) {
                setPage((previous) => previous - 1);
            } else {
                await loadWarehouses();
            }

            Swal.fire({
                icon: 'success',
                title: 'Deleted',
                text: 'Warehouse deleted successfully.',
                timer: 1600,
                showConfirmButton: false,
            });
        } catch (error: any) {
            Swal.fire({
                icon: 'error',
                title: 'Delete Failed',
                text:
                    error.response?.data?.message ||
                    'Warehouse ကို ဖျက်၍မရပါ။',
            });
        }
    };

    const handleToggleActive = async (warehouse: Warehouse) => {
        const result = await Swal.fire({
            title: warehouse.is_active
                ? 'Deactivate Warehouse?'
                : 'Activate Warehouse?',
            text: warehouse.name,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Confirm',
        });

        if (!result.isConfirmed) return;

        try {
            await warehouseService.update(warehouse.id, {
                is_active: !warehouse.is_active,
            });

            await loadWarehouses();

            Swal.fire({
                icon: 'success',
                title: 'Updated',
                timer: 1300,
                showConfirmButton: false,
            });
        } catch (error: any) {
            Swal.fire({
                icon: 'error',
                title: 'Update Failed',
                text:
                    error.response?.data?.message ||
                    'Status ကို ပြောင်းလဲ၍မရပါ။',
            });
        }
    };

    const handleSetDefault = async (warehouse: Warehouse) => {
        if (warehouse.is_default) return;

        const result = await Swal.fire({
            title: 'Set Default Warehouse?',
            text: `${warehouse.name} ကို Default Warehouse အဖြစ် သတ်မှတ်မှာပါ။`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Set Default',
        });

        if (!result.isConfirmed) return;

        try {
            await warehouseService.update(warehouse.id, {
                is_default: true,
            });

            await loadWarehouses();

            Swal.fire({
                icon: 'success',
                title: 'Default Updated',
                text: 'Default Warehouse ပြောင်းလဲပြီးပါပြီ။',
                timer: 1600,
                showConfirmButton: false,
            });
        } catch (error: any) {
            Swal.fire({
                icon: 'error',
                title: 'Update Failed',
                text:
                    error.response?.data?.message ||
                    'Default Warehouse ပြောင်း၍မရပါ။',
            });
        }
    };

    const activeCount = warehouses.filter(
        (warehouse) => warehouse.is_active
    ).length;

    const defaultWarehouse = warehouses.find(
        (warehouse) => warehouse.is_default
    );

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl space-y-6">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
                            <span>Admin</span>
                            <span className="text-slate-300">/</span>
                            <span>Inventory</span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Warehouse Management
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Manage warehouses, locations and inventory storage.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
                    >
                        <span className="text-lg">+</span>
                        Add Warehouse
                    </button>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                    <StatCard
                        title="Total Warehouses"
                        value={total}
                        icon="🏢"
                        color="indigo"
                    />

                    <StatCard
                        title="Active on This Page"
                        value={activeCount}
                        icon="✓"
                        color="emerald"
                    />

                    <StatCard
                        title="Inactive on This Page"
                        value={warehouses.length - activeCount}
                        icon="◷"
                        color="amber"
                    />

                    <StatCard
                        title="Default Warehouse"
                        value={defaultWarehouse?.name || 'Not Set'}
                        icon="★"
                        color="violet"
                        isText
                    />
                </div>

                {/* Main Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Warehouse List
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {total} warehouses registered
                            </p>
                        </div>

                        <div className="relative w-full sm:max-w-sm">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                🔍
                            </span>

                            <input
                                type="text"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="Search name, code, township..."
                                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10"
                            />
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[850px] text-left">
                            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                <tr>
                                    <th className="px-6 py-4 font-semibold">Warehouse</th>
                                    <th className="px-6 py-4 font-semibold">Location</th>
                                    <th className="px-6 py-4 font-semibold">Inventory</th>
                                    <th className="px-6 py-4 font-semibold">Status</th>
                                    <th className="px-6 py-4 font-semibold">Default</th>
                                    <th className="px-6 py-4 text-right font-semibold">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center text-slate-500">
                                            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                                            Loading warehouses...
                                        </td>
                                    </tr>
                                ) : filteredWarehouses.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-16 text-center">
                                            <div className="mb-3 text-4xl">🏢</div>
                                            <h3 className="font-semibold text-slate-800">
                                                No warehouses found
                                            </h3>
                                            <p className="mt-1 text-sm text-slate-500">
                                                Create your first warehouse to get started.
                                            </p>
                                        </td>
                                    </tr>
                                ) : (
                                    filteredWarehouses.map((warehouse) => (
                                        <tr
                                            key={warehouse.id}
                                            className="transition hover:bg-slate-50/80"
                                        >
                                            <td className="px-6 py-5">
                                                <div className="font-semibold text-slate-900">
                                                    {warehouse.name}
                                                </div>
                                                <div className="mt-1 text-xs text-slate-500">
                                                    Code: {warehouse.code}
                                                </div>
                                                {warehouse.phone && (
                                                    <div className="mt-1 text-xs text-slate-400">
                                                        {warehouse.phone}
                                                    </div>
                                                )}
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="text-sm text-slate-700">
                                                    {warehouse.township || '—'}
                                                </div>
                                                <div className="mt-1 text-xs text-slate-500">
                                                    {warehouse.region || '—'}
                                                </div>
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex flex-wrap gap-2">
                                                    <CountBadge
                                                        label="Stocks"
                                                        count={warehouse.stocks_count ?? 0}
                                                    />
                                                    <CountBadge
                                                        label="Movements"
                                                        count={warehouse.movements_count ?? 0}
                                                    />
                                                    <CountBadge
                                                        label="Reservations"
                                                        count={warehouse.reservations_count ?? 0}
                                                    />
                                                </div>
                                            </td>

                                            <td className="px-6 py-5">
                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                        warehouse.is_active
                                                            ? 'bg-emerald-50 text-emerald-700'
                                                            : 'bg-slate-100 text-slate-500'
                                                    }`}
                                                >
                                                    {warehouse.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5">
                                                {warehouse.is_default ? (
                                                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                                                        ★ Default
                                                    </span>
                                                ) : (
                                                    <button
                                                        onClick={() => handleSetDefault(warehouse)}
                                                        disabled={!warehouse.is_active}
                                                        className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 disabled:cursor-not-allowed disabled:text-slate-300"
                                                    >
                                                        Set Default
                                                    </button>
                                                )}
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => openEditModal(warehouse)}
                                                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        onClick={() => handleToggleActive(warehouse)}
                                                        className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                                                    >
                                                        {warehouse.is_active ? 'Disable' : 'Enable'}
                                                    </button>

                                                    <button
                                                        onClick={() => handleDelete(warehouse)}
                                                        className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
                    <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-sm text-slate-500">
                            Page {page} of {lastPage} · {total} total records
                        </p>

                        <div className="flex items-center gap-2">
                            <button
                                disabled={page <= 1 || loading}
                                onClick={() => setPage((previous) => previous - 1)}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <button
                                disabled={page >= lastPage || loading}
                                onClick={() => setPage((previous) => previous + 1)}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create / Edit Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingWarehouse ? 'Edit Warehouse' : 'Create Warehouse'}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter warehouse information below.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                disabled={saving}
                                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 gap-5 p-6 sm:grid-cols-2">

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Warehouse Name *
                                    </label>
                                    <input
                                        value={form.name}
                                        onChange={(event) => updateField('name', event.target.value)}
                                        placeholder="e.g. Yangon Main Warehouse"
                                        maxLength={150}
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Warehouse Code *
                                    </label>
                                    <input
                                        value={form.code}
                                        onChange={(event) => updateField('code', event.target.value.toUpperCase())}
                                        placeholder="WH-YGN-001"
                                        maxLength={50}
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Phone
                                    </label>
                                    <input
                                        value={form.phone}
                                        onChange={(event) => updateField('phone', event.target.value)}
                                        placeholder="09xxxxxxxxx"
                                        maxLength={30}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Region / State
                                    </label>
                                    <input
                                        value={form.region}
                                        onChange={(event) => updateField('region', event.target.value)}
                                        placeholder="Yangon Region"
                                        maxLength={150}
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Township
                                    </label>
                                    <input
                                        value={form.township}
                                        onChange={(event) => updateField('township', event.target.value)}
                                        placeholder="Mayangone"
                                        maxLength={150}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Full Address
                                    </label>
                                    <textarea
                                        value={form.address}
                                        onChange={(event) => updateField('address', event.target.value)}
                                        placeholder="Enter full warehouse address..."
                                        rows={3}
                                        maxLength={1000}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
                                    <input
                                        id="warehouse-active"
                                        type="checkbox"
                                        checked={form.is_active}
                                        onChange={(event) => updateField('is_active', event.target.checked)}
                                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <label htmlFor="warehouse-active" className="cursor-pointer">
                                        <span className="block text-sm font-semibold text-slate-800">
                                            Active Warehouse
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Enable this warehouse.
                                        </span>
                                    </label>
                                </div>

                                <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
                                    <input
                                        id="warehouse-default"
                                        type="checkbox"
                                        checked={form.is_default}
                                        onChange={(event) => updateField('is_default', event.target.checked)}
                                        disabled={!form.is_active}
                                        className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                    />
                                    <label htmlFor="warehouse-default" className="cursor-pointer">
                                        <span className="block text-sm font-semibold text-slate-800">
                                            Default Warehouse
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Use as the primary warehouse.
                                        </span>
                                    </label>
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    disabled={saving}
                                    className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editingWarehouse
                                            ? 'Update Warehouse'
                                            : 'Create Warehouse'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

/* Statistics Card */
interface StatCardProps {
    title: string;
    value: string | number;
    icon: string;
    color: 'indigo' | 'emerald' | 'amber' | 'violet';
    isText?: boolean;
}

const StatCard = ({
    title,
    value,
    icon,
    color,
    isText = false,
}: StatCardProps) => {
    const colors = {
        indigo: 'bg-indigo-50 text-indigo-600',
        emerald: 'bg-emerald-50 text-emerald-600',
        amber: 'bg-amber-50 text-amber-600',
        violet: 'bg-violet-50 text-violet-600',
    };

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">{title}</p>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${colors[color]}`}>
                    {icon}
                </div>
            </div>

            <div className={`mt-4 font-bold text-slate-900 ${isText ? 'truncate text-lg' : 'text-3xl'}`}>
                {value}
            </div>
        </div>
    );
};

/* Count Badge */
const CountBadge = ({
    label,
    count,
}: {
    label: string;
    count: number;
}) => (
    <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs text-slate-600">
        {label}: <strong>{count}</strong>
    </span>
);

export default WarehouseManagement;
