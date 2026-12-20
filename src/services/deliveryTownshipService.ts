
import api from './api';

export interface DeliveryTownship {
    id: number;
    region: string;
    township: string;
    slug: string;
    postal_code: string | null;
    is_active: boolean;
    rates_count?: number;
    created_at?: string;
    updated_at?: string;
}

export interface DeliveryTownshipFormData {
    region: string;
    township: string;
    slug: string;
    postal_code: string;
    is_active: boolean;
}

export interface TownshipPagination {
    current_page: number;
    data: DeliveryTownship[];
    last_page: number;
    per_page: number;
    total: number;
}

interface TownshipListResponse {
    success: boolean;
    data: TownshipPagination;
}

interface TownshipResponse {
    success: boolean;
    message?: string;
    data: DeliveryTownship;
}

const deliveryTownshipService = {
    async getAll(params?: {
        search?: string;
        region?: string;
        status?: 'active' | 'inactive';
        page?: number;
        per_page?: number;
    }): Promise<TownshipPagination> {
        const response = await api.get<TownshipListResponse>(
            '/admin/delivery-townships',
            { params }
        );

        return response.data.data;
    },

    async getById(id: number): Promise<DeliveryTownship> {
        const response = await api.get<TownshipResponse>(
            `/admin/delivery-townships/${id}`
        );

        return response.data.data;
    },

    async create(
        payload: DeliveryTownshipFormData
    ): Promise<TownshipResponse> {
        const response = await api.post<TownshipResponse>(
            '/admin/delivery-townships',
            payload
        );

        return response.data;
    },

    async update(
        id: number,
        payload: DeliveryTownshipFormData
    ): Promise<TownshipResponse> {
        const response = await api.put<TownshipResponse>(
            `/admin/delivery-townships/${id}`,
            payload
        );

        return response.data;
    },

    async delete(id: number): Promise<void> {
        await api.delete(`/admin/delivery-townships/${id}`);
    },

    async toggleStatus(id: number): Promise<TownshipResponse> {
        const response = await api.patch<TownshipResponse>(
            `/admin/delivery-townships/${id}/toggle-status`
        );

        return response.data;
    },
};

export default deliveryTownshipService;
