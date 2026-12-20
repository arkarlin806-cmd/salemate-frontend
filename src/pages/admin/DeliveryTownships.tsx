
import { useCallback, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import deliveryTownshipService, {
    type DeliveryTownship,
    type DeliveryTownshipFormData,
} from '../../services/deliveryTownshipService';

const initialForm: DeliveryTownshipFormData = {
    region: '',
    township: '',
    slug: '',
    postal_code: '',
    is_active: true,
};

function getErrorMessage(error: any): string {
    const errors = error?.response?.data?.errors;

    if (errors && typeof errors === 'object') {
        const firstError = Object.values(errors).flat()[0];

        if (firstError) return String(firstError);
    }

    return (
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong. Please try again.'
    );
}

function generateSlug(value: string): string {
    return value
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

export default function DeliveryTownships() {
    const [townships, setTownships] = useState<DeliveryTownship[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState('');
    const [region, setRegion] = useState('');
    const [status, setStatus] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingTownship, setEditingTownship] =
        useState<DeliveryTownship | null>(null);

    const [form, setForm] =
        useState<DeliveryTownshipFormData>(initialForm);

    const fetchTownships = useCallback(async () => {
        try {
            setLoading(true);

            const result = await deliveryTownshipService.getAll({
                search: search.trim() || undefined,
                region: region.trim() || undefined,
                status: status
                    ? status as 'active' | 'inactive'
                    : undefined,
                page,
                per_page: 10,
            });

            setTownships(result.data);
            setLastPage(result.last_page);
            setTotal(result.total);
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Unable to load townships',
                text: getErrorMessage(error),
            });
        } finally {
            setLoading(false);
        }
    }, [search, region, status, page]);

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchTownships();
        }, 350);

        return () => clearTimeout(timer);
    }, [fetchTownships]);

    const openCreateModal = () => {
        setEditingTownship(null);
        setForm({ ...initialForm });
        setModalOpen(true);
    };

    const openEditModal = (township: DeliveryTownship) => {
        setEditingTownship(township);

        setForm({
            region: township.region,
            township: township.township,
            slug: township.slug,
            postal_code: township.postal_code || '',
            is_active: township.is_active,
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingTownship(null);
        setForm({ ...initialForm });
    };

    const handleChange = (
        field: keyof DeliveryTownshipFormData,
        value: string | boolean
    ) => {
        setForm(previous => ({
            ...previous,
            [field]: value,
        }));
    };

    const handleTownshipNameChange = (value: string) => {
        setForm(previous => ({
            ...previous,
            township: value,
            slug: editingTownship
                ? previous.slug
                : generateSlug(`${previous.region}-${value}`),
        }));
    };

    const handleRegionChange = (value: string) => {
        setForm(previous => ({
            ...previous,
            region: value,
            slug: editingTownship
                ? previous.slug
                : generateSlug(`${value}-${previous.township}`),
        }));
    };

    const handleSubmit = async (
        event: React.FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();

        if (saving) return;

        try {
            setSaving(true);

            const payload: DeliveryTownshipFormData = {
                region: form.region.trim(),
                township: form.township.trim(),
                slug: form.slug.trim().toLowerCase(),
                postal_code: form.postal_code.trim(),
                is_active: form.is_active,
            };

            if (editingTownship) {
                await deliveryTownshipService.update(
                    editingTownship.id,
                    payload
                );
            } else {
                await deliveryTownshipService.create(payload);
            }

            setModalOpen(false);
            setEditingTownship(null);
            setForm({ ...initialForm });

            await Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: editingTownship
                    ? 'Township updated successfully.'
                    : 'Township created successfully.',
                timer: 1500,
                showConfirmButton: false,
            });

            if (page !== 1) {
                setPage(1);
            } else {
                await fetchTownships();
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

    const handleDelete = async (township: DeliveryTownship) => {
        const result = await Swal.fire({
            icon: 'warning',
            title: 'Delete Township?',
            text: `Are you sure you want to delete ${township.township}, ${township.region}?`,
            showCancelButton: true,
            confirmButtonText: 'Yes, delete it',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#dc2626',
        });

        if (!result.isConfirmed) return;

        try {
            await deliveryTownshipService.delete(township.id);

            await Swal.fire({
                icon: 'success',
                title: 'Deleted!',
                text: 'Township deleted successfully.',
                timer: 1500,
                showConfirmButton: false,
            });

            if (townships.length === 1 && page > 1) {
                setPage(current => current - 1);
            } else {
                await fetchTownships();
            }
        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Delete failed',
                text: getErrorMessage(error),
            });
        }
    };

    const handleToggleStatus = async (township: DeliveryTownship) => {
        const result = await Swal.fire({
            icon: 'question',
            title: 'Change Township Status?',
            text: `Do you want to ${
                township.is_active ? 'deactivate' : 'activate'
            } ${township.township}?`,
            showCancelButton: true,
            confirmButtonText: 'Yes, continue',
            cancelButtonText: 'Cancel',
        });

        if (!result.isConfirmed) return;

        try {
            await deliveryTownshipService.toggleStatus(township.id);

            await fetchTownships();

            Swal.fire({
                icon: 'success',
                title: 'Updated!',
                text: 'Township status updated successfully.',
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
                            Delivery Townships
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage delivery regions and townships.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                    >
                        <span className="text-lg">+</span>
                        Add Township
                    </button>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Total Townships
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
                            {townships.filter(item => item.is_active).length}
                        </h2>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">
                            Inactive on this page
                        </p>
                        <h2 className="mt-2 text-3xl font-bold text-slate-500">
                            {townships.filter(item => !item.is_active).length}
                        </h2>
                    </div>
                </div>

                {/* Filters */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                        <input
                            type="search"
                            value={search}
                            onChange={event => {
                                setSearch(event.target.value);
                                setPage(1);
                            }}
                            placeholder="Search township, region or slug..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                        />

                        <input
                            type="text"
                            value={region}
                            onChange={event => {
                                setRegion(event.target.value);
                                setPage(1);
                            }}
                            placeholder="Filter by region..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                        />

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

                {/* Township Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Township List
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                {total} township(s) found
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={fetchTownships}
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
                                    Loading townships...
                                </p>
                            </div>
                        </div>
                    ) : townships.length === 0 ? (
                        <div className="px-5 py-16 text-center">
                            <div className="text-4xl">📍</div>

                            <h3 className="mt-3 font-bold text-slate-800">
                                No townships found
                            </h3>

                            <p className="mt-1 text-sm text-slate-500">
                                Add a delivery township to get started.
                            </p>

                            <button
                                type="button"
                                onClick={openCreateModal}
                                className="mt-5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                            >
                                Add Township
                            </button>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[850px] text-left">
                                    <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4">Township</th>
                                            <th className="px-5 py-4">Region</th>
                                            <th className="px-5 py-4">Slug</th>
                                            <th className="px-5 py-4">Postal Code</th>
                                            <th className="px-5 py-4">Rates</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {townships.map(township => (
                                            <tr
                                                key={township.id}
                                                className="transition hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="font-semibold text-slate-900">
                                                        {township.township}
                                                    </div>
                                                    <div className="mt-1 text-xs text-slate-400">
                                                        ID: {township.id}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {township.region}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs text-slate-700">
                                                        {township.slug}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4 text-sm text-slate-600">
                                                    {township.postal_code || '—'}
                                                </td>

                                                <td className="px-5 py-4 text-sm font-semibold text-slate-700">
                                                    {township.rates_count ?? 0}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleToggleStatus(township)}
                                                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                                                            township.is_active
                                                                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                        }`}
                                                    >
                                                        {township.is_active ? '● Active' : '○ Inactive'}
                                                    </button>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditModal(township)}
                                                            className="rounded-lg border border-indigo-100 px-3 py-2 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-50"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            type="button"
                                                            onClick={() => handleDelete(township)}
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
                                    {editingTownship
                                        ? 'Edit Delivery Township'
                                        : 'Add Delivery Township'}
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    Enter region and township information.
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

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Region *
                                        </label>

                                        <input
                                            required
                                            maxLength={100}
                                            value={form.region}
                                            onChange={event =>
                                                handleRegionChange(event.target.value)
                                            }
                                            placeholder="e.g. Yangon"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Township *
                                        </label>

                                        <input
                                            required
                                            maxLength={120}
                                            value={form.township}
                                            onChange={event =>
                                                handleTownshipNameChange(event.target.value)
                                            }
                                            placeholder="e.g. Hlaing"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Slug *
                                        </label>

                                        <input
                                            required
                                            maxLength={180}
                                            pattern="[a-z0-9]+(-[a-z0-9]+)*"
                                            value={form.slug}
                                            onChange={event =>
                                                handleChange(
                                                    'slug',
                                                    event.target.value.toLowerCase()
                                                )
                                            }
                                            placeholder="yangon-hlaing"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-mono outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />

                                        <p className="mt-1 text-xs text-slate-400">
                                            English lowercase letters, numbers and hyphens only.
                                        </p>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Postal Code
                                        </label>

                                        <input
                                            maxLength={20}
                                            value={form.postal_code}
                                            onChange={event =>
                                                handleChange(
                                                    'postal_code',
                                                    event.target.value
                                                )
                                            }
                                            placeholder="e.g. 11051"
                                            className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>
                                </div>

                                <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">
                                    <input
                                        type="checkbox"
                                        checked={form.is_active}
                                        onChange={event =>
                                            handleChange(
                                                'is_active',
                                                event.target.checked
                                            )
                                        }
                                        className="h-5 w-5 accent-indigo-600"
                                    />

                                    <span>
                                        <span className="block text-sm font-semibold text-slate-800">
                                            Active Township
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Available for customer delivery selection.
                                        </span>
                                    </span>
                                </label>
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
                                        : editingTownship
                                            ? 'Update Township'
                                            : 'Create Township'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
