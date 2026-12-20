
import api from './api';

export interface DeliveryRateServiceOption {
    id: number;
    name: string;
    code: string;
}

export interface DeliveryRateTownshipOption {
    id: number;
    region: string;
    township: string;
}

export interface DeliveryRate {
    id: number;
    delivery_service_id: number;
    delivery_township_id: number;
    base_fee: string | number;
    additional_weight_fee: string | number;
    free_delivery_minimum: string | number | null;
    estimated_days_min: number;
    estimated_days_max: number;
    is_active: boolean;
    delivery_service: DeliveryRateServiceOption;
    township: DeliveryRateTownshipOption;
    created_at: string;
    updated_at: string;
}

export interface DeliveryRatePayload {
    delivery_service_id: number;
    delivery_township_id: number;
    base_fee: number;
    additional_weight_fee: number;
    free_delivery_minimum: number | null;
    estimated_days_min: number;
    estimated_days_max: number;
    is_active: boolean;
}

export interface DeliveryRateFilters {
    search?: string;
    delivery_service_id?: number | '';
    delivery_township_id?: number | '';
    status?: string;
    page?: number;
    per_page?: number;
}

export interface PaginatedRates {
    data: DeliveryRate[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

const deliveryRateService = {
    async getOptions() {
        const response = await api.get('/admin/delivery-rates/options');

        return response.data as {
            services: DeliveryRateServiceOption[];
            townships: DeliveryRateTownshipOption[];
        };
    },

    async getRates(params: DeliveryRateFilters = {}) {
        const response = await api.get('/admin/delivery-rates', {
            params,
        });

        return response.data as PaginatedRates;
    },

    async createRate(payload: DeliveryRatePayload) {
        const response = await api.post(
            '/admin/delivery-rates',
            payload
        );

        return response.data;
    },

    async updateRate(id: number, payload: DeliveryRatePayload) {
        const response = await api.put(
            `/admin/delivery-rates/${id}`,
            payload
        );

        return response.data;
    },

    async toggleStatus(id: number) {
        const response = await api.patch(
            `/admin/delivery-rates/${id}/toggle-status`
        );

        return response.data;
    },

    async deleteRate(id: number) {
        const response = await api.delete(
            `/admin/delivery-rates/${id}`
        );

        return response.data;
    },
};

export default deliveryRateService;
