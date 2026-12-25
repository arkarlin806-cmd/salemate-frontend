
import api from './api';

export interface ProductVariant {
    id?: number;
    product_id?: number;
    name: string;
    sku: string;
    barcode: string;
    price: string;
    compare_at_price: string;
    cost_price: string;
    weight: string;
    attributes: Record<string, string>;
    is_active: boolean;
}

export interface ProductImage {
    id: number;
    product_id: number;
    product_variant_id: number | null;
    image_path: string;
    image_url: string | null;
    alt_text: string | null;
    is_primary: boolean;
    sort_order: number;
}

export interface Product {
    id: number;
    category_id: number | null;
    name: string;
    slug: string;
    brand: string | null;
    description: string | null;
    status: 'draft' | 'active' | 'archived';
    has_variants: boolean;
    attributes: Record<string, unknown> | null;
    category?: { id: number; name: string } | null;
    variants?: ProductVariant[];
    images?: ProductImage[];
    primary_image?: ProductImage | ProductImage[] | null;
    variants_count?: number;
    images_count?: number;
    created_at: string;
}

export interface ProductFormData {
    category_id: string;
    name: string;
    brand: string;
    description: string;
    status: 'draft' | 'active' | 'archived';
    has_variants: boolean;
    variants: ProductVariant[];
    images: File[];
}

const ALLOWED_IMAGE_TYPES = [
    'image/jpeg',
    'image/png',
    'image/webp',
];

const MAX_IMAGE_SIZE = 2 * 1024 * 1024;

function validateImages(images: File[]): void {
    if (!Array.isArray(images)) {
        throw new Error('Images must be an array.');
    }

    if (images.length > 10) {
        throw new Error('Maximum 10 images are allowed.');
    }

    images.forEach((image, index) => {
        if (!(image instanceof File)) {
            throw new Error(`Image ${index + 1} is not a valid file.`);
        }

        if (!ALLOWED_IMAGE_TYPES.includes(image.type)) {
            throw new Error(
                `${image.name}: Only JPG, JPEG, PNG and WEBP images are allowed.`
            );
        }

        if (image.size > MAX_IMAGE_SIZE) {
            throw new Error(
                `${image.name}: Image size must not exceed 2 MB.`
            );
        }
    });
}

function toFormData(data: ProductFormData): FormData {
    const formData = new FormData();

    formData.append('category_id', data.category_id);
    formData.append('name', data.name);
    formData.append('brand', data.brand);
    formData.append('description', data.description);
    formData.append('status', data.status);
    formData.append('has_variants', data.has_variants ? '1' : '0');

    data.variants.forEach((variant, index) => {
        if (variant.id) {
            formData.append(
                `variants[${index}][id]`,
                String(variant.id)
            );
        }

        formData.append(`variants[${index}][name]`, variant.name);
        formData.append(`variants[${index}][sku]`, variant.sku);
        formData.append(`variants[${index}][barcode]`, variant.barcode);
        formData.append(`variants[${index}][price]`, variant.price);

        formData.append(
            `variants[${index}][compare_at_price]`,
            variant.compare_at_price
        );

        formData.append(
            `variants[${index}][cost_price]`,
            variant.cost_price
        );

        formData.append(`variants[${index}][weight]`, variant.weight);

        formData.append(
            `variants[${index}][is_active]`,
            variant.is_active ? '1' : '0'
        );

        Object.entries(variant.attributes || {}).forEach(([key, value]) => {
            if (key.trim() && value.trim()) {
                formData.append(
                    `variants[${index}][attributes][${key}]`,
                    value
                );
            }
        });
    });

    validateImages(data.images || []);

    data.images.forEach((image, index) => {
        formData.append(
            `images[${index}]`,
            image,
            image.name
        );
    });

    return formData;
}
// function debugFormData(formData: FormData): void {
//     console.group('PRODUCT FORM DATA');

//     formData.forEach((value, key) => {
//         if (value instanceof File) {
//             console.log('IMAGE FILE:', {
//                 key,
//                 name: value.name,
//                 type: value.type,
//                 size: value.size,
//                 isFile: true,
//             });
//         } else {
//             console.log('FIELD:', key, value);
//         }
//     });

//     console.groupEnd();
// }
const productService = {
    async getAll(params: {
        search?: string;
        category_id?: number | '';
        status?: string;
        page?: number;
    } = {}) {
        const response = await api.get('/admin/products', { params });
        return response.data;
    },

    async getById(id: number) {
        const response = await api.get(`/admin/products/${id}`);
        return response.data;
    },

    async create(data: ProductFormData) {
        const formData = toFormData(data);
    
        return api.post('/admin/products', formData, {
            headers: {
                'Content-Type': undefined,
            },
        });
    },
    
    async update(id: number, data: ProductFormData) {
        const formData = toFormData(data);
    
        formData.append('_method', 'PUT');
    
        return api.post(`/admin/products/${id}`, formData, {
            headers: {
                'Content-Type': undefined,
            },
        });
    },

    async delete(id: number) {
        const response = await api.delete(`/admin/products/${id}`);
        return response.data;
    },
};

export default productService;
