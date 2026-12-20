
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import categoryService, {
    type Category,
    type CategoryForm,
} from '../../../services/categoryService';

const emptyForm: CategoryForm = {
    name: '',
    description: '',
    parent_id: '',
    image: null,
    is_active: true,
    sort_order: 0,
};

export default function CategoryManagement() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [allCategories, setAllCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState<Category | null>(null);
    const [form, setForm] = useState<CategoryForm>(emptyForm);
    const [preview, setPreview] = useState('');

    const loadCategories = useCallback(async () => {
        try {
            setLoading(true);

            const response = await categoryService.getAll({
                search,
                status,
                page,
            });

            const paginator = response.data;
            setCategories(paginator?.data ?? []);
            setLastPage(paginator?.last_page ?? 1);
            setTotal(paginator?.total ?? 0);
        } catch (error) {
            console.error(error);
            Swal.fire('Error', 'Categories ရယူ၍မရပါ။', 'error');
        } finally {
            setLoading(false);
        }
    }, [search, status, page]);

    const loadParentCategories = async () => {
        try {
            const response = await categoryService.getAll({ page: 1 });
            setAllCategories(response.data?.data ?? []);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        void loadCategories();
    }, [loadCategories]);

    useEffect(() => {
        void loadParentCategories();
    }, []);

    const openCreate = () => {
        setEditing(null);
        setForm(emptyForm);
        setPreview('');
        setModalOpen(true);
    };

    const openEdit = (category: Category) => {
        setEditing(category);
        setForm({
            name: category.name,
            description: category.description ?? '',
            parent_id: category.parent_id ? String(category.parent_id) : '',
            image: null,
            is_active: category.is_active,
            sort_order: category.sort_order,
        });

        setPreview(
            category.image
                ? `http://127.0.0.1:8000/storage/${category.image}`
                : ''
        );

        setModalOpen(true);
    };

    const handleImage = (file: File | null) => {
        setForm(current => ({ ...current, image: file }));

        if (file) {
            setPreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!form.name.trim()) {
            Swal.fire('Required', 'Category name ထည့်ပေးပါ။', 'warning');
            return;
        }

        try {
            setSaving(true);

            if (editing) {
                await categoryService.update(editing.id, form);
            } else {
                await categoryService.create(form);
            }

            setModalOpen(false);

            await Swal.fire({
                icon: 'success',
                title: 'Success',
                text: editing
                    ? 'Category updated successfully.'
                    : 'Category created successfully.',
                timer: 1500,
                showConfirmButton: false,
            });

            await loadCategories();
        } catch (error: any) {
            const errors = error?.response?.data?.errors;
            const message = errors
                ? Object.values(errors).flat().join('\n')
                : error?.response?.data?.message || 'Operation failed.';

            Swal.fire('Error', String(message), 'error');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (category: Category) => {
        const result = await Swal.fire({
            title: 'Delete Category?',
            text: `Are you sure you want to delete "${category.name}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'Yes, Delete',
        });

        if (!result.isConfirmed) return;

        try {
            await categoryService.delete(category.id);

            await Swal.fire({
                icon: 'success',
                title: 'Deleted',
                text: 'Category deleted successfully.',
                timer: 1400,
                showConfirmButton: false,
            });

            await loadCategories();
        } catch (error: any) {
            Swal.fire(
                'Cannot Delete',
                error?.response?.data?.message || 'Delete failed.',
                'error'
            );
        }
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditing(null);
        setForm(emptyForm);
        setPreview('');
    };

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">

                {/* Header */}
                <div className="mb-8 overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-violet-700 to-purple-700 p-7 text-white shadow-xl shadow-indigo-200 sm:p-9">
                    <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-bold tracking-[0.2em] text-indigo-200">
                                ADMINISTRATION / CATALOG
                            </p>
                            <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                                Category Management
                            </h1>
                            <p className="mt-2 max-w-xl text-sm text-indigo-100">
                                Organize your products and manage category structure.
                            </p>
                        </div>

                        <button
                            onClick={openCreate}
                            className="rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-indigo-700 shadow-lg transition hover:bg-indigo-50"
                        >
                            + Create Category
                        </button>
                    </div>
                </div>

                {/* Statistics */}
                <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <StatCard title="Total Categories" value={total} icon="▦" />
                    <StatCard
                        title="Active Categories"
                        value={categories.filter(c => c.is_active).length}
                        icon="✓"
                    />
                    <StatCard
                        title="Inactive Categories"
                        value={categories.filter(c => !c.is_active).length}
                        icon="◷"
                    />
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                All Categories
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Search and manage your categories.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <input
                                value={search}
                                onChange={e => {
                                    setSearch(e.target.value);
                                    setPage(1);
                                }}
                                placeholder="Search category..."
                                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 sm:w-64"
                            />

                            <select
                                value={status}
                                onChange={e => {
                                    setStatus(e.target.value);
                                    setPage(1);
                                }}
                                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500"
                            >
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="p-16 text-center text-sm text-slate-500">
                            Loading categories...
                        </div>
                    ) : categories.length === 0 ? (
                        <div className="p-16 text-center">
                            <div className="text-5xl">▦</div>
                            <h3 className="mt-4 font-bold text-slate-800">
                                No Categories Found
                            </h3>
                            <p className="mt-2 text-sm text-slate-500">
                                Create your first category to get started.
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[850px] text-left">
                                <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                    <tr>
                                        <th className="px-6 py-4">Category</th>
                                        <th className="px-6 py-4">Parent</th>
                                        <th className="px-6 py-4">Products</th>
                                        <th className="px-6 py-4">Sort Order</th>
                                        <th className="px-6 py-4">Status</th>
                                        <th className="px-6 py-4 text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-slate-100">
                                    {categories.map(category => (
                                        <tr key={category.id} className="transition hover:bg-slate-50">
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-indigo-50 text-xl text-indigo-600">
                                                        {category.image ? (
                                                            <img
                                                                src={`http://127.0.0.1:8000/storage/${category.image}`}
                                                                alt={category.name}
                                                                className="h-full w-full object-cover"
                                                            />
                                                        ) : '▦'}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-800">
                                                            {category.name}
                                                        </p>
                                                        <p className="mt-1 text-xs text-slate-400">
                                                            {category.slug}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-6 py-5 text-sm text-slate-500">
                                                {category.parent?.name || 'Main Category'}
                                            </td>

                                            <td className="px-6 py-5">
                                                <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-semibold text-indigo-700">
                                                    {category.products_count ?? 0}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5 text-sm text-slate-600">
                                                {category.sort_order}
                                            </td>

                                            <td className="px-6 py-5">
                                                <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${category.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                                    {category.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>

                                            <td className="px-6 py-5">
                                                <div className="flex justify-end gap-2">
                                                    <Link
                                                        to={`/admin/categories/${category.id}`}
                                                        title="View"
                                                        className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
                                                    >
                                                        View
                                                    </Link>

                                                    <button
                                                        onClick={() => openEdit(category)}
                                                        className="rounded-lg border border-indigo-100 px-3 py-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50"
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        onClick={() => void handleDelete(category)}
                                                        className="rounded-lg border border-red-100 px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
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
                    )}

                    {/* Pagination */}
                    <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 sm:flex-row">
                        <p className="text-sm text-slate-500">
                            Page {page} of {lastPage} · {total} categories
                        </p>

                        <div className="flex gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage(p => p - 1)}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40"
                            >
                                Previous
                            </button>
                            <button
                                disabled={page >= lastPage}
                                onClick={() => setPage(p => p + 1)}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Create / Edit Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm">
                    <div className="my-8 w-full max-w-2xl rounded-3xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-xl font-extrabold text-slate-900">
                                    {editing ? 'Edit Category' : 'Create Category'}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Enter your category information below.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                className="rounded-xl bg-slate-100 px-3 py-2 text-slate-500 hover:bg-slate-200"
                            >
                                ✕
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Category Name *
                                </label>
                                <input
                                    required
                                    maxLength={150}
                                    value={form.name}
                                    onChange={e => setForm({ ...form, name: e.target.value })}
                                    placeholder="e.g. Electronics"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Description
                                </label>
                                <textarea
                                    rows={3}
                                    value={form.description}
                                    onChange={e => setForm({ ...form, description: e.target.value })}
                                    placeholder="Describe this category..."
                                    className="w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Parent Category
                                    </label>
                                    <select
                                        value={form.parent_id}
                                        onChange={e => setForm({ ...form, parent_id: e.target.value })}
                                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                    >
                                        <option value="">No Parent (Main Category)</option>
                                        {allCategories
                                            .filter(c => c.id !== editing?.id)
                                            .map(c => (
                                                <option key={c.id} value={c.id}>
                                                    {c.name}
                                                </option>
                                            ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Sort Order
                                    </label>
                                    <input
                                        type="number"
                                        min={0}
                                        value={form.sort_order}
                                        onChange={e => setForm({ ...form, sort_order: Number(e.target.value) })}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold text-slate-700">
                                    Category Image
                                </label>

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={e => handleImage(e.target.files?.[0] ?? null)}
                                    className="w-full rounded-xl border border-slate-200 p-3 text-sm"
                                />

                                {preview && (
                                    <img
                                        src={preview}
                                        alt="Category preview"
                                        className="mt-3 h-28 w-28 rounded-xl border border-slate-200 object-cover"
                                    />
                                )}
                            </div>

                            <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                                <input
                                    type="checkbox"
                                    checked={form.is_active}
                                    onChange={e => setForm({ ...form, is_active: e.target.checked })}
                                    className="h-5 w-5 accent-indigo-600"
                                />
                                <span>
                                    <span className="block text-sm font-semibold text-slate-800">
                                        Active Category
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        Make this category available for products.
                                    </span>
                                </span>
                            </label>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-indigo-600 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editing
                                            ? 'Update Category'
                                            : 'Create Category'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

function StatCard({
    title,
    value,
    icon,
}: {
    title: string;
    value: number;
    icon: string;
}) {
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">{title}</p>
                    <h3 className="mt-2 text-3xl font-extrabold text-slate-900">
                        {value}
                    </h3>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-xl font-bold text-indigo-600">
                    {icon}
                </div>
            </div>
        </div>
    );
}
