
import { useCallback, useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import deliveryService, {
    type DeliveryService,
    type DeliveryServiceFormData,
} from '../../services/deliveryService';

const initialForm: DeliveryServiceFormData = {
    name: '',
    code: '',
    phone: '',
    website: '',
    description: '',
    supports_cod: true,
    is_active: true,
};

function getErrorMessage(error: any): string {
    const errors = error?.response?.data?.errors;

    if (errors && typeof errors === 'object') {
        const firstError = Object.values(errors).flat()[0];
        if (firstError) return String(firstError);
    }

    return error?.response?.data?.message ||
        error?.message ||
        'Something went wrong. Please try again.';
}

export default function DeliveryServices() {
    const [services, setServices] = useState<DeliveryService[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);

    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingService, setEditingService] =
        useState<DeliveryService | null>(null);

    const [form, setForm] =
        useState<DeliveryServiceFormData>(initialForm);

    const fetchServices = useCallback(async () => {
        try {
            setLoading(true);

            const result = await deliveryService.getAll({
                search: search.trim() || undefined,
                status: status
                    ? status as 'active' | 'inactive'
                    : undefined,
                page,
                per_page: 10,
            });

            setServices(result.data);
            setLastPage(result.last_page);
            setTotal(result.total);
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Unable to load services',
                text: getErrorMessage(error),
            });
        } finally {
            setLoading(false);
        }
    }, [search, status, page]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchServices();
        }, 350);

        return () => clearTimeout(timer);
    }, [fetchServices]);

    const openCreateModal = () => {
        setEditingService(null);
        setForm({ ...initialForm });
        setModalOpen(true);
    };

    const openEditModal = (service: DeliveryService) => {
        setEditingService(service);

        setForm({
            name: service.name,
            code: service.code,
            phone: service.phone || '',
            website: service.website || '',
            description: service.description || '',
            supports_cod: service.supports_cod,
            is_active: service.is_active,
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingService(null);
        setForm({ ...initialForm });
    };

    const handleChange = (
        field: keyof DeliveryServiceFormData,
        value: string | boolean
    ) => {
        setForm(previous => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (saving) return;

        try {
            setSaving(true);

            const payload: DeliveryServiceFormData = {
                ...form,
                name: form.name.trim(),
                code: form.code.trim().toUpperCase(),
                phone: form.phone.trim(),
                website: form.website.trim(),
                description: form.description.trim(),
            };

            if (editingService) {
                await deliveryService.update(
                    editingService.id,
                    payload
                );
            } else {
                await deliveryService.create(payload);
            }

            setModalOpen(false);
            setEditingService(null);
            setForm({ ...initialForm });

            await Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: editingService
                    ? 'Delivery service updated successfully.'
                    : 'Delivery service created successfully.',
                timer: 1500,
                showConfirmButton: false,
            });

            if (page !== 1) {
                setPage(1);
            } else {
                await fetchServices();
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Save failed',
                text: getErrorMessage(error),
            });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (service: DeliveryService) => {
        const result = await Swal.fire({
            icon: 'warning',
            title: 'Delete delivery service?',
            text: `Are you sure you want to delete "${service.name}"?`,
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#dc2626',
        });

        if (!result.isConfirmed) return;

        try {
            await deliveryService.delete(service.id);

            await Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: 'Delivery service deleted successfully.',
                timer: 1500,
                showConfirmButton: false,
            });

            if (services.length === 1 && page > 1) {
                setPage(current => current - 1);
            } else {
                await fetchServices();
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Delete failed',
                text: getErrorMessage(error),
            });
        }
    };

    const handleToggleStatus = async (service: DeliveryService) => {
        const result = await Swal.fire({
            icon: 'question',
            title: 'Change service status?',
            text: `Do you want to ${
                service.is_active ? 'deactivate' : 'activate'
            } ${service.name}?`,
            showCancelButton: true,
            confirmButtonText: 'Yes, continue',
            cancelButtonText: 'Cancel',
        });

        if (!result.isConfirmed) return;

        try {
            await deliveryService.toggleStatus(service.id);
            await fetchServices();

            Swal.fire({
                icon: 'success',
                title: 'Updated!',
                text: 'Service status has been updated.',
                timer: 1200,
                showConfirmButton: false,
            });
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Update failed',
                text: getErrorMessage(error),
            });
        }
    };

    const changePage = (nextPage: number) => {
        if (nextPage < 1 || nextPage > lastPage) return;
        setPage(nextPage);
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl space-y-6">

                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-indigo-600">
                            <span>Admin</span>
                            <span>/</span>
                            <span>Delivery Management</span>
                        </div>

                        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                            Delivery Services
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage your delivery providers and services.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                    >
                        <span className="text-lg">+</span>
                        Add Delivery Service
                    </button>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Total Services
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-slate-900">
                            {total}
                        </h2>
                    </div>

                    <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Active on this page
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                            {services.filter(item => item.is_active).length}
                        </h2>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Inactive on this page
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-slate-500">
                            {services.filter(item => !item.is_active).length}
                        </h2>
                    </div>
                </div>

                {/* Filters */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <div className="relative md:col-span-2">
                            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                🔍
                            </span>

                            <input
                                type="search"
                                value={search}
                                onChange={event => {
                                    setSearch(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search name, code or phone..."
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                            />
                        </div>

                        <select
                            value={status}
                            onChange={event => {
                                setStatus(event.target.value);
                                setPage(1);
                            }}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                        >
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Service List
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                {total} delivery service(s) found
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={fetchServices}
                            disabled={loading}
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                        >
                            ↻ Refresh
                        </button>
                    </div>

                    {loading ? (
                        <div className="flex min-h-64 items-center justify-center">
                            <div className="text-center">
                                <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                                <p className="mt-3 text-sm text-slate-500">
                                    Loading services...
                                </p>
                            </div>
                        </div>
                    ) : services.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <div className="text-4xl">🚚</div>
                            <h3 className="mt-3 font-bold text-slate-800">
                                No delivery services found
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Add a new delivery service to get started.
                            </p>
                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                            >
                                Add Service
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">
                                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4">Service</th>
                                            <th className="px-5 py-4">Code</th>
                                            <th className="px-5 py-4">Contact</th>
                                            <th className="px-5 py-4">COD</th>
                                            <th className="px-5 py-4">Rates</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {services.map(service => (
                                            <tr
                                                key={service.id}
                                                className="transition hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="font-semibold text-slate-900">
                                                        {service.name}
                                                    </div>
                                                    <div className="mt-1 max-w-48 truncate text-xs text-slate-500">
                                                        {service.description || 'No description'}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-700">
                                                        {service.code}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {service.phone || '—'}
                                                </td>

                                                <td className="px-5 py-4">
                                                    {service.supports_cod ? (
                                                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                                            Supported
                                                        </span>
                                                    ) : (
                                                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-500">
                                                            Not supported
                                                        </span>
                                                    )}
                                                </td>

                                                <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                                                    {service.rates_count ?? 0}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleStatus(service)}
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                                                            service.is_active
                                                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                        }`}
                                                    >
                                                        {service.is_active ? '● Active' : '○ Inactive'}
                                                    </button>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(service)}
                                                            className="rounded-lg border border-indigo-100 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(service)}
                                                            className="rounded-lg border border-red-100 px-3 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
                                <p className="text-xs text-slate-500">
                                    Page {page} of {lastPage} · {total} results
                                </p>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={page <= 1}
                                        onClick={() => changePage(page - 1)}
                                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Previous
                                    </button>

                                    <span className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white">
                                        {page}
                                    </span>

                                    <button
                                        type="button"
                                        disabled={page >= lastPage}
                                        onClick={() => changePage(page + 1)}
                                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Create / Edit Modal */}
            {modalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
                    onMouseDown={event => {
                        if (event.target === event.currentTarget) {
                            closeModal();
                        }
                    }}
                >
                    <div className="my-auto w-full max-w-2xl overflow-hidden rounded-3xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingService ? 'Edit Delivery Service' : 'Add Delivery Service'}
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Enter your delivery provider information.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-xl text-slate-500 hover:bg-slate-200 disabled:opacity-50"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Service Name *
                                        </label>
                                        <input
                                            required
                                            maxLength={150}
                                            value={form.name}
                                            onChange={event => handleChange('name', event.target.value)}
                                            placeholder="e.g. Royal Express"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Service Code *
                                        </label>
                                        <input
                                            required
                                            maxLength={60}
                                            pattern="[A-Za-z0-9_-]+"
                                            value={form.code}
                                            onChange={event => handleChange('code', event.target.value.toUpperCase())}
                                            placeholder="ROYAL_EXPRESS"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm uppercase outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                        <p className="mt-1 text-xs text-slate-400">
                                            Letters, numbers, _ and - only.
                                        </p>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Phone Number
                                        </label>
                                        <input
                                            maxLength={30}
                                            value={form.phone}
                                            onChange={event => handleChange('phone', event.target.value)}
                                            placeholder="09xxxxxxxxx"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Website
                                        </label>
                                        <input
                                            type="url"
                                            maxLength={255}
                                            value={form.website}
                                            onChange={event => handleChange('website', event.target.value)}
                                            placeholder="https://example.com"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Description
                                        </label>
                                        <textarea
                                            rows={3}
                                            maxLength={2000}
                                            value={form.description}
                                            onChange={event => handleChange('description', event.target.value)}
                                            placeholder="Describe this delivery service..."
                                            className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">
                                        <input
                                            type="checkbox"
                                            checked={form.supports_cod}
                                            onChange={event => handleChange('supports_cod', event.target.checked)}
                                            className="h-5 w-5 accent-indigo-600"
                                        />
                                        <span>
                                            <span className="block text-sm font-semibold text-slate-800">
                                                Cash on Delivery
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                Supports COD orders
                                            </span>
                                        </span>
                                    </label>

                                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">
                                        <input
                                            type="checkbox"
                                            checked={form.is_active}
                                            onChange={event => handleChange('is_active', event.target.checked)}
                                            className="h-5 w-5 accent-indigo-600"
                                        />
                                        <span>
                                            <span className="block text-sm font-semibold text-slate-800">
                                                Active Service
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                Available for customers
                                            </span>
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
                                    className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editingService
                                            ? 'Update Service'
                                            : 'Create Service'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
