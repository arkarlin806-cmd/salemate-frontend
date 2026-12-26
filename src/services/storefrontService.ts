
import api from './api';

export interface StoreProductVariant {
    id: number;
    product_id: number;
    name: string | null;
    sku: string;
    is_active: boolean;
    price: string | number;
    compare_at_price: string | number | null;
    attributes: Record<string, string> | null;
}

export interface StoreProductImage {
    id: number;
    product_id: number;
    product_variant_id: number | null;
    image_path: string;
    image_url: string | null;
    alt_text: string | null;
    is_primary: boolean;
    sort_order: number;
}

export interface StoreProduct {
    id: number;
    name: string;
    slug: string;
    brand: string | null;
    description: string | null;
    status: string;
    category_id: number | null;
    category: {
        id: number;
        name: string;
        slug: string;
    } | null;
    variants: StoreProductVariant[];
    images: StoreProductImage[];
    min_price: string | number | null;
    max_price: string | number | null;
}

export interface StoreFilters {
    categories: {
        id: number;
        name: string;
        slug: string;
    }[];
    brands: string[];
}

export interface StoreProductResponse {
    success: boolean;
    data: {
        data: StoreProduct[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
    filters: StoreFilters;
}

const storefrontService = {
    async getProducts(params: {
        search?: string;
        category_id?: string;
        brand?: string;
        min_price?: string;
        max_price?: string;
        sort?: string;
        page?: number;
        per_page?: number;
    } = {}) {
        const response = await api.get('/store/products', { params });
        return response.data as StoreProductResponse;
    },

    async getProduct(slug: string) {
        const response = await api.get(
            `/store/products/${encodeURIComponent(slug)}`
        );

        return response.data;
    },
};

export default storefrontService;
