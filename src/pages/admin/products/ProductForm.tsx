
import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';

import productService, {
    type ProductFormData,
    type ProductVariant,
    type ProductImage,
} from '../../../services/productService';

import categoryService, {
    type Category,
} from '../../../services/categoryService';

const emptyVariant = (): ProductVariant => ({
    name: '',
    sku: '',
    barcode: '',
    price: '',
    compare_at_price: '',
    cost_price: '',
    weight: '',
    attributes: {},
    is_active: true,
});

const initialForm = (): ProductFormData => ({
    category_id: '',
    name: '',
    brand: '',
    description: '',
    status: 'draft',
    has_variants: false,
    variants: [emptyVariant()],
    images: [],
});

function ProductForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);

    const [form, setForm] = useState<ProductFormData>(initialForm);
    const [categories, setCategories] = useState<Category[]>([]);
    const [existingImages, setExistingImages] = useState<ProductImage[]>([]);
    const [loading, setLoading] = useState(isEdit);
    const [saving, setSaving] = useState(false);

    // Load categories and existing product data.
    useEffect(() => {
        let cancelled = false;

        const loadData = async () => {
            try {
                const categoryResponse = await categoryService.getAll({
                    status: 'active',
                    page: 1,
                });

                if (cancelled) return;

                setCategories(categoryResponse.data?.data ?? []);

                if (isEdit) {
                    const response = await productService.getById(Number(id));

                    if (cancelled) return;

                    const product = response.data;

                    setForm({
                        category_id: product.category_id
                            ? String(product.category_id)
                            : '',
                        name: product.name ?? '',
                        brand: product.brand ?? '',
                        description: product.description ?? '',
                        status: product.status,
                        has_variants: Boolean(product.has_variants),

                        variants: product.variants?.length
                            ? product.variants.map((variant: ProductVariant) => ({
                                ...variant,
                                name: variant.name ?? '',
                                sku: variant.sku ?? '',
                                barcode: variant.barcode ?? '',
                                price: String(variant.price ?? ''),
                                compare_at_price: String(
                                    variant.compare_at_price ?? ''
                                ),
                                cost_price: String(variant.cost_price ?? ''),
                                weight: String(variant.weight ?? ''),
                                attributes: variant.attributes ?? {},
                                is_active: Boolean(variant.is_active),
                            }))
                            : [emptyVariant()],

                        images: [],
                    });

                    setExistingImages(
                        Array.isArray(product.images)
                            ? product.images
                            : []
                    );
                }
            } catch (error) {
                if (cancelled) return;

                console.error('Product loading error:', error);

                await Swal.fire({
                    icon: 'error',
                    title: 'Unable to load product',
                    text: 'Please check your connection and try again.',
                });

                if (isEdit) {
                    navigate('/admin/products');
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadData();

        return () => {
            cancelled = true;
        };
    }, [id, isEdit, navigate]);

    // Clean up local image preview URLs.
    useEffect(() => {
        const previewUrls = form.images.map((image) =>
            URL.createObjectURL(image)
        );

        return () => {
            previewUrls.forEach((url) => URL.revokeObjectURL(url));
        };
    }, [form.images]);

    const updateField = <K extends keyof ProductFormData>(
        key: K,
        value: ProductFormData[K]
    ) => {
        setForm((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const updateVariant = (
        index: number,
        key: keyof ProductVariant,
        value: unknown
    ) => {
        setForm((previous) => ({
            ...previous,
            variants: previous.variants.map((variant, variantIndex) =>
                variantIndex === index
                    ? { ...variant, [key]: value }
                    : variant
            ),
        }));
    };

    const updateAttribute = (
        index: number,
        key: string,
        value: string
    ) => {
        const variant = form.variants[index];

        updateVariant(index, 'attributes', {
            ...variant.attributes,
            [key]: value,
        });
    };

    const addVariant = () => {
        setForm((previous) => ({
            ...previous,
            has_variants: true,
            variants: [...previous.variants, emptyVariant()],
        }));
    };

    const removeVariant = (index: number) => {
        if (form.variants.length <= 1) return;

        setForm((previous) => ({
            ...previous,
            variants: previous.variants.filter(
                (_, variantIndex) => variantIndex !== index
            ),
        }));
    };

    // Handle new image selection.
    const handleImageChange = (files: FileList | null) => {
        if (!files || files.length === 0) return;

        const selected = Array.from(files);

        if (selected.length + existingImages.length + form.images.length > 10) {
            void Swal.fire({
                icon: 'warning',
                title: 'Image limit reached',
                text: 'A product can have a maximum of 10 images.',
            });
            return;
        }

        const invalidFile = selected.find(
            (file) =>
                !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
                file.size > 2 * 1024 * 1024
        );

        if (invalidFile) {
            void Swal.fire({
                icon: 'warning',
                title: 'Invalid image',
                text: 'Use JPG, PNG or WEBP images up to 2MB each.',
            });
            return;
        }

        updateField('images', [...form.images, ...selected]);
    };

    const removeNewImage = (index: number) => {
        updateField(
            'images',
            form.images.filter((_, imageIndex) => imageIndex !== index)
        );
    };

    // Save product.
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!form.name.trim()) {
            await Swal.fire('Product name required', '', 'warning');
            return;
        }

        if (form.variants.some((variant) => !variant.sku.trim())) {
            await Swal.fire(
                'SKU required',
                'Please enter an SKU for every variant.',
                'warning'
            );
            return;
        }

        if (
            form.variants.some(
                (variant) =>
                    variant.price === '' ||
                    !Number.isFinite(Number(variant.price)) ||
                    Number(variant.price) < 0
            )
        ) {
            await Swal.fire(
                'Invalid price',
                'Please enter a valid price for every variant.',
                'warning'
            );
            return;
        }

        if (!form.has_variants && form.variants.length !== 1) {
            await Swal.fire(
                'Variant configuration',
                'A product without variants must have exactly one default variant.',
                'warning'
            );
            return;
        }

        setSaving(true);

        try {
            if (isEdit) {
                await productService.update(Number(id), form);
            } else {
                await productService.create(form);
            }

            await Swal.fire({
                icon: 'success',
                title: isEdit ? 'Product updated' : 'Product created',
                text: 'Your product has been saved successfully.',
                timer: 1600,
                showConfirmButton: false,
            });

            navigate('/admin/products');
        } catch (error: unknown) {
            console.error('Product save error:', error);

            const message =
                typeof error === 'object' &&
                error !== null &&
                'response' in error
                    ? (
                        error as {
                            response?: {
                                data?: {
                                    message?: string;
                                    errors?: Record<string, string[]>;
                                };
                            };
                        }
                    ).response?.data
                    : undefined;

            const validationMessages = message?.errors
                ? Object.values(message.errors).flat().join('\n')
                : message?.message;

            await Swal.fire({
                icon: 'error',
                title: 'Unable to save product',
                text:
                    validationMessages ||
                    'Please check your form and try again.',
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">
            <div className="mx-auto max-w-5xl space-y-6">

                {/* Header */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <p className="text-sm font-bold uppercase tracking-widest text-indigo-600">
                            Product Catalog
                        </p>

                        <h1 className="mt-1 text-3xl font-black text-slate-900">
                            {isEdit ? 'Edit Product' : 'Create Product'}
                        </h1>

                        <p className="mt-1 text-sm text-slate-500">
                            Manage product information, variants and images.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => navigate('/admin/products')}
                        className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
                    >
                        ← Back to Products
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Product Information */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <h2 className="text-lg font-black text-slate-900">
                            Product Information
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Basic information displayed in your catalog.
                        </p>

                        <div className="mt-6 grid gap-5 md:grid-cols-2">
                            <div className="md:col-span-2">
                                <label className="mb-2 block text-sm font-bold text-slate-700">
                                    Product Name *
                                </label>

                                <input
                                    required
                                    maxLength={200}
                                    value={form.name}
                                    onChange={(e) =>
                                        updateField('name', e.target.value)
                                    }
                                    placeholder="Example: Premium Cotton T-Shirt"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold text-slate-700">
                                    Category
                                </label>

                                <select
                                    value={form.category_id}
                                    onChange={(e) =>
                                        updateField('category_id', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                >
                                    <option value="">Uncategorized</option>

                                    {categories.map((category) => (
                                        <option
                                            key={category.id}
                                            value={category.id}
                                        >
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold text-slate-700">
                                    Brand
                                </label>

                                <input
                                    maxLength={150}
                                    value={form.brand}
                                    onChange={(e) =>
                                        updateField('brand', e.target.value)
                                    }
                                    placeholder="Brand name"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold text-slate-700">
                                    Product Status
                                </label>

                                <select
                                    value={form.status}
                                    onChange={(e) =>
                                        updateField(
                                            'status',
                                            e.target.value as ProductFormData['status']
                                        )
                                    }
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
                                >
                                    <option value="draft">Draft</option>
                                    <option value="active">Active</option>
                                    <option value="archived">Archived</option>
                                </select>
                            </div>

                            <div className="md:col-span-2">
                                <label className="mb-2 block text-sm font-bold text-slate-700">
                                    Description
                                </label>

                                <textarea
                                    rows={5}
                                    value={form.description}
                                    onChange={(e) =>
                                        updateField('description', e.target.value)
                                    }
                                    placeholder="Describe your product..."
                                    className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                                />
                            </div>
                        </div>
                    </section>

                    {/* Variants */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-lg font-black text-slate-900">
                                    Product Variants & Pricing
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Set SKU, price and stock identity for each variant.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={addVariant}
                                className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                            >
                                + Add Variant
                            </button>
                        </div>

                        <label className="mt-5 flex items-center gap-3 rounded-xl bg-indigo-50 p-4">
                            <input
                                type="checkbox"
                                checked={form.has_variants}
                                onChange={(e) => {
                                    const checked = e.target.checked;

                                    if (
                                        !checked &&
                                        form.variants.length > 1
                                    ) {
                                        void Swal.fire(
                                            'Multiple variants exist',
                                            'Remove extra variants before disabling variants.',
                                            'info'
                                        );
                                        return;
                                    }

                                    updateField('has_variants', checked);
                                }}
                                className="h-4 w-4 accent-indigo-600"
                            />

                            <span className="text-sm font-bold text-indigo-900">
                                This product has multiple options (Size, Color, etc.)
                            </span>
                        </label>

                        <div className="mt-5 space-y-5">
                            {form.variants.map((variant, index) => (
                                <div
                                    key={variant.id ?? `new-${index}`}
                                    className="rounded-xl border border-slate-200 p-4 sm:p-5"
                                >
                                    <div className="mb-4 flex items-center justify-between">
                                        <h3 className="font-black text-slate-800">
                                            {form.has_variants
                                                ? `Variant ${index + 1}`
                                                : 'Default Variant'}
                                        </h3>

                                        {form.variants.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() => removeVariant(index)}
                                                className="text-sm font-bold text-red-600 hover:text-red-700"
                                            >
                                                Remove
                                            </button>
                                        )}
                                    </div>

                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-600">
                                                Variant Name
                                            </label>

                                            <input
                                                value={variant.name}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        index,
                                                        'name',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Black / Large"
                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-600">
                                                SKU *
                                            </label>

                                            <input
                                                required
                                                value={variant.sku}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        index,
                                                        'sku',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="TSH-BLK-L"
                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-600">
                                                Barcode
                                            </label>

                                            <input
                                                value={variant.barcode}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        index,
                                                        'barcode',
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-600">
                                                Selling Price (MMK) *
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                required
                                                value={variant.price}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        index,
                                                        'price',
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-600">
                                                Compare Price (MMK)
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={variant.compare_at_price}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        index,
                                                        'compare_at_price',
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-600">
                                                Cost Price (MMK)
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={variant.cost_price}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        index,
                                                        'cost_price',
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-600">
                                                Weight (kg)
                                            </label>

                                            <input
                                                type="number"
                                                min="0"
                                                step="0.001"
                                                value={variant.weight}
                                                onChange={(e) =>
                                                    updateVariant(
                                                        index,
                                                        'weight',
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-600">
                                                Size
                                            </label>

                                            <input
                                                value={variant.attributes.size ?? ''}
                                                onChange={(e) =>
                                                    updateAttribute(
                                                        index,
                                                        'size',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="S, M, L, XL"
                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-1.5 block text-xs font-bold text-slate-600">
                                                Color
                                            </label>

                                            <input
                                                value={variant.attributes.color ?? ''}
                                                onChange={(e) =>
                                                    updateAttribute(
                                                        index,
                                                        'color',
                                                        e.target.value
                                                    )
                                                }
                                                placeholder="Black, White, Red"
                                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-indigo-500"
                                            />
                                        </div>
                                    </div>

                                    <label className="mt-4 flex items-center gap-2 text-sm text-slate-600">
                                        <input
                                            type="checkbox"
                                            checked={variant.is_active}
                                            onChange={(e) =>
                                                updateVariant(
                                                    index,
                                                    'is_active',
                                                    e.target.checked
                                                )
                                            }
                                            className="accent-indigo-600"
                                        />

                                        Variant is active
                                    </label>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Product Images */}
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                        <h2 className="text-lg font-black text-slate-900">
                            Product Images
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            JPG, PNG or WEBP. Maximum 2MB per image and 10 images per product.
                        </p>

                        {/* Existing B2 Images */}
                        {existingImages.length > 0 && (
                            <div className="mt-5">
                                <p className="mb-3 text-sm font-bold text-slate-700">
                                    Existing Images
                                </p>

                                <div className="flex flex-wrap gap-4">
                                    {existingImages.map((image) => (
                                        <div
                                            key={image.id}
                                            className="relative flex flex-col items-center"
                                        >
                                            {image.image_url ? (
                                                <img
                                                    src={image.image_url}
                                                    alt={image.alt_text || 'Product image'}
                                                    loading="lazy"
                                                    className="h-24 w-24 rounded-xl border border-slate-200 bg-slate-50 object-cover"
                                                    onError={(e) => {
                                                        e.currentTarget.style.display = 'none';
                                                    }}
                                                />
                                            ) : (
                                                <div className="flex h-24 w-24 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-2 text-center text-xs text-slate-400">
                                                    Image unavailable
                                                </div>
                                            )}

                                            {image.is_primary && (
                                                <span className="mt-2 rounded-full bg-indigo-600 px-3 py-1 text-[10px] font-bold text-white">
                                                    Primary
                                                </span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Upload Area */}
                        <label className="mt-5 flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/50 p-6 text-center transition hover:bg-indigo-50">
                            <span className="text-3xl">📸</span>

                            <span className="mt-2 text-sm font-bold text-indigo-700">
                                Choose product images
                            </span>

                            <span className="mt-1 text-xs text-slate-500">
                                Select multiple images
                            </span>

                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                className="hidden"
                                onChange={(e) => {
                                    handleImageChange(e.target.files);
                                    e.target.value = '';
                                }}
                            />
                        </label>

                        {/* New Image Previews */}
                        {form.images.length > 0 && (
                            <div className="mt-5">
                                <p className="mb-3 text-sm font-bold text-slate-700">
                                    New Images
                                </p>

                                <div className="flex flex-wrap gap-3">
                                    {form.images.map((image, index) => (
                                        <div
                                            key={`${image.name}-${index}`}
                                            className="relative"
                                        >
                                            <img
                                                src={URL.createObjectURL(image)}
                                                alt={image.name}
                                                className="h-24 w-24 rounded-xl border border-slate-200 object-cover"
                                            />

                                            <button
                                                type="button"
                                                onClick={() => removeNewImage(index)}
                                                className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-red-600 text-xs font-bold text-white shadow"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </section>

                    {/* Submit */}
                    <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                        <button
                            type="button"
                            onClick={() => navigate('/admin/products')}
                            className="rounded-xl border border-slate-200 bg-white px-6 py-3 font-bold text-slate-700 hover:bg-slate-100"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={saving}
                            className="rounded-xl bg-indigo-600 px-8 py-3 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving
                                ? 'Saving...'
                                : isEdit
                                    ? 'Save Changes'
                                    : 'Create Product'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default ProductForm;
