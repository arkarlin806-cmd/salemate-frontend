
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import categoryService, { type Category } from '../../../services/categoryService';

export default function CategoryDetails() {
    const { id } = useParams<{ id: string }>();

    const [category, setCategory] = useState<Category | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const response = await categoryService.getById(Number(id));
                setCategory(response.data);
            } catch (error) {
                console.error(error);
                Swal.fire('Error', 'Category details ရယူ၍မရပါ။', 'error');
            } finally {
                setLoading(false);
            }
        };

        void load();
    }, [id]);

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-500">
                Loading category...
            </div>
        );
    }

    if (!category) {
        return (
            <div className="min-h-screen bg-slate-50 p-8 text-center">
                <h2 className="text-xl font-bold text-slate-800">
                    Category Not Found
                </h2>
                <Link to="/admin/categories" className="mt-4 inline-block text-indigo-600">
                    Back to Categories
                </Link>
            </div>
        );
    }

    const imageUrl = category.image
        ? `http://127.0.0.1:8000/storage/${category.image}`
        : null;

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
            <div className="mx-auto max-w-5xl">
                <Link
                    to="/admin/categories"
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                >
                    ← Back to Categories
                </Link>

                <div className="mt-5 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                    <div className="bg-gradient-to-r from-indigo-700 to-purple-700 px-7 py-8 text-white">
                        <p className="text-xs font-bold tracking-widest text-indigo-200">
                            CATEGORY DETAILS
                        </p>

                        <h1 className="mt-3 text-3xl font-extrabold">
                            {category.name}
                        </h1>

                        <p className="mt-2 text-sm text-indigo-100">
                            Category ID: #{category.id}
                        </p>
                    </div>

                    <div className="grid gap-8 p-6 md:grid-cols-[220px_1fr] md:p-8">
                        <div>
                            {imageUrl ? (
                                <img
                                    src={imageUrl}
                                    alt={category.name}
                                    className="aspect-square w-full rounded-2xl border border-slate-200 object-cover"
                                />
                            ) : (
                                <div className="flex aspect-square items-center justify-center rounded-2xl bg-indigo-50 text-6xl text-indigo-300">
                                    ▦
                                </div>
                            )}
                        </div>

                        <div>
                            <div className="flex flex-wrap items-start justify-between gap-4">
                                <div>
                                    <h2 className="text-xl font-bold text-slate-900">
                                        {category.name}
                                    </h2>
                                    <p className="mt-1 text-sm text-slate-400">
                                        {category.slug}
                                    </p>
                                </div>

                                <span className={`rounded-full px-4 py-2 text-xs font-bold ${category.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
                                    {category.is_active ? 'ACTIVE' : 'INACTIVE'}
                                </span>
                            </div>

                            <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-600">
                                {category.description || 'No description provided.'}
                            </p>

                            <div className="mt-7 grid gap-4 sm:grid-cols-2">
                                <Info label="Parent Category" value={category.parent?.name || 'Main Category'} />
                                <Info label="Sort Order" value={String(category.sort_order)} />
                                <Info label="Total Products" value={String(category.products_count ?? 0)} />
                                <Info label="Created Date" value={new Date(category.created_at).toLocaleDateString()} />
                            </div>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 p-6 md:p-8">
                        <h2 className="text-lg font-bold text-slate-900">
                            Child Categories
                        </h2>

                        {category.children?.length ? (
                            <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                {category.children.map(child => (
                                    <Link
                                        key={child.id}
                                        to={`/admin/categories/${child.id}`}
                                        className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition hover:border-indigo-300 hover:bg-indigo-50"
                                    >
                                        <div>
                                            <p className="font-semibold text-slate-800">
                                                {child.name}
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400">
                                                {child.slug}
                                            </p>
                                        </div>
                                        <span className="text-indigo-600">→</span>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <p className="mt-3 text-sm text-slate-500">
                                No child categories.
                            </p>
                        )}
                    </div>

                    <div className="flex justify-end border-t border-slate-100 p-6">
                        <Link
                            to="/admin/categories"
                            className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                        >
                            Back to Category List
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Info({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl bg-slate-50 p-4">
            <p className="text-xs font-medium text-slate-400">{label}</p>
            <p className="mt-2 font-semibold text-slate-800">{value}</p>
        </div>
    );
}
