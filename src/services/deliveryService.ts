
import api from './api';

export interface DeliveryService {
    id: number;
    name: string;
    code: string;
    phone: string | null;
    website: string | null;
    description: string | null;
    supports_cod: boolean;
    is_active: boolean;
    rates_count?: number;
    created_at?: string;
    updated_at?: string;
}

export interface DeliveryServiceFormData {
    name: string;
    code: string;
    phone: string;
    website: string;
    description: string;
    supports_cod: boolean;
    is_active: boolean;
}

export interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

export interface PaginatedDeliveryServices {
    current_page: number;
    data: DeliveryService[];
    last_page: number;
    per_page: number;
    total: number;
    links: PaginationLink[];
}

export interface DeliveryServiceResponse {
    success: boolean;
    message?: string;
    data: DeliveryService;
}

export interface DeliveryServiceListResponse {
    success: boolean;
    message?: string;
    data: PaginatedDeliveryServices;
}

const deliveryService = {
    async getAll(params?: {
        search?: string;
        status?: 'active' | 'inactive';
        page?: number;
        per_page?: number;
    }): Promise<PaginatedDeliveryServices> {
        const response = await api.get<DeliveryServiceListResponse>(
            '/admin/delivery-services',
            { params }
        );

        return response.data.data;
    },

    async getById(id: number): Promise<DeliveryService> {
        const response = await api.get<DeliveryServiceResponse>(
            `/admin/delivery-services/${id}`
        );

        return response.data.data;
    },

    async create(
        payload: DeliveryServiceFormData
    ): Promise<DeliveryServiceResponse> {
        const response = await api.post<DeliveryServiceResponse>(
            '/admin/delivery-services',
            payload
        );

        return response.data;
    },

    async update(
        id: number,
        payload: DeliveryServiceFormData
    ): Promise<DeliveryServiceResponse> {
        const response = await api.put<DeliveryServiceResponse>(
            `/admin/delivery-services/${id}`,
            payload
        );

        return response.data;
    },

    async delete(id: number): Promise<void> {
        await api.delete(`/admin/delivery-services/${id}`);
    },

    async toggleStatus(id: number): Promise<DeliveryServiceResponse> {
        const response = await api.patch<DeliveryServiceResponse>(
            `/admin/delivery-services/${id}/toggle-status`
        );

        return response.data;
    },
};

export default deliveryService;
