
import api from './api';

export interface DeliveryServiceOption {
    id: number;
    name: string;
}

export interface DeliveryTownshipOption {
    id: number;
    name: string;
    region: string | null;
}

export interface DeliveryOptions {
    services: DeliveryServiceOption[];
    townships: DeliveryTownshipOption[];
}

export interface CheckoutPayload {
    customer: {
        name: string;
        phone: string;
        email?: string;
    };
    channel: 'website';
    items: {
        product_variant_id: number;
        quantity: number;
    }[];
    delivery_service_id: number;
    delivery_township_id: number;
    region: string;
    township: string;
    city?: string;
    delivery_address: string;
    landmark?: string;
    payment_method: 'cod' | 'online';
    payment_provider?: string;
    customer_note?: string;
}

const checkoutService = {
    async getDeliveryOptions(): Promise<DeliveryOptions> {
        const response = await api.get('/delivery/options');

        return response.data.data;
    },

    async createOrder(payload: CheckoutPayload) {
        const response = await api.post('/orders', payload);

        return response.data;
    },
};

export default checkoutService;
