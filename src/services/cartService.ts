
import api from './api';

export interface CartProduct {
    id: number;
    name: string;
    slug: string;
}

export interface CartVariant {
    id: number;
    name: string | null;
    sku: string;
}

export interface CartItem {
    id: number;
    product: CartProduct;
    variant: CartVariant;
    image: string | null;
    quantity: number;
    unit_price: number;
    added_price: number;
    price_changed: boolean;
    line_total: number;
}

export interface CartData {
    id: number;
    items: CartItem[];
    items_count: number;
    subtotal: number;
    currency: string;
}

interface CartResponse {
    success: boolean;
    data: CartData;
}

const cartService = {
    async getCart(): Promise<CartData> {
        const response = await api.get<CartResponse>('/cart');

        return response.data.data;
    },

    async addToCart(
        productVariantId: number,
        quantity: number = 1
    ) {
        const response = await api.post('/cart/items', {
            product_variant_id: productVariantId,
            quantity,
        });

        return response.data;
    },

    async updateQuantity(
        itemId: number,
        quantity: number
    ) {
        const response = await api.put(`/cart/items/${itemId}`, {
            quantity,
        });

        return response.data;
    },

    async removeItem(itemId: number) {
        const response = await api.delete(`/cart/items/${itemId}`);

        return response.data;
    },

    async clearCart() {
        const response = await api.delete('/cart');

        return response.data;
    },
};

export default cartService;
