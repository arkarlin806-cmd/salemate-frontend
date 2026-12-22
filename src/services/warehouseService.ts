
import api from './api';

export interface Warehouse {
    id: number;
    name: string;
    code: string;
    phone: string | null;
    region: string | null;
    township: string | null;
    address: string | null;
    is_default: boolean;
    is_active: boolean;
    stocks_count?: number;
    movements_count?: number;
    reservations_count?: number;
    created_at?: string;
    updated_at?: string;
}

export interface WarehousePayload {
    name: string;
    code: string;
    phone?: string | null;
    region?: string | null;
    township?: string | null;
    address?: string | null;
    is_default?: boolean;
    is_active?: boolean;
}

export interface PaginatedResponse<T> {
    current_page: number;
    data: T[];
    last_page: number;
    per_page: number;
    total: number;
    next_page_url: string | null;
    prev_page_url: string | null;
}

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

const warehouseService = {
    async getAll(page = 1): Promise<PaginatedResponse<Warehouse>> {
        const response = await api.get<ApiResponse<PaginatedResponse<Warehouse>>>(
            '/admin/warehouses',
            { params: { page } }
        );

        return response.data.data;
    },

    async getById(id: number): Promise<Warehouse> {
        const response = await api.get<ApiResponse<Warehouse>>(
            `/admin/warehouses/${id}`
        );

        return response.data.data;
    },

    async create(payload: WarehousePayload): Promise<Warehouse> {
        const response = await api.post<ApiResponse<Warehouse>>(
            '/admin/warehouses',
            payload
        );

        return response.data.data;
    },

    async update(
        id: number,
        payload: Partial<WarehousePayload>
    ): Promise<Warehouse> {
        const response = await api.put<ApiResponse<Warehouse>>(
            `/admin/warehouses/${id}`,
            payload
        );

        return response.data.data;
    },

    async delete(id: number): Promise<void> {
        await api.delete(`/admin/warehouses/${id}`);
    },
};

export default warehouseService;
