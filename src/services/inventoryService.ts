
import api from './api';

export interface InventoryWarehouse {
    id: number;
    name: string;
    code: string;
    is_default: boolean;
}

export interface InventoryVariant {
    id: number;
    name: string | null;
    sku: string;
    price: string | number;
    product: {
        id: number;
        name: string;
        slug: string;
    } | null;
}

export interface InventoryStock {
    id: number;
    warehouse: InventoryWarehouse;
    product: {
        id: number;
        name: string;
        slug: string;
    } | null;
    variant: InventoryVariant;
    quantity: number;
    reserved_quantity: number;
    available_quantity: number;
    low_stock_threshold: number;
    is_low_stock: boolean;
    updated_at: string;
}

export interface StockMovement {
    id: number;
    warehouse: InventoryWarehouse;
    variant: InventoryVariant;
    type: 'stock_in' | 'stock_out' | 'adjustment';
    quantity: number;
    quantity_before: number;
    quantity_after: number;
    notes: string | null;
    created_at: string;
    user: {
        id: number;
        name: string;
        email: string;
    } | null;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface StockAdjustmentPayload {
    warehouse_id: number;
    product_variant_id: number;
    type: 'stock_in' | 'stock_out' | 'adjustment';
    quantity?: number;
    new_quantity?: number;
    low_stock_threshold?: number;
    notes?: string;
}

const inventoryService = {
    async getWarehouses(): Promise<InventoryWarehouse[]> {
        const response = await api.get('/admin/inventory/warehouses');
        return response.data.data;
    },

    async getVariants(search = ''): Promise<InventoryVariant[]> {
        const response = await api.get('/admin/inventory/variants', {
            params: { search },
        });

        return response.data.data;
    },

    async getStocks(params: {
        search?: string;
        warehouse_id?: number | '';
        stock_status?: string;
        page?: number;
        per_page?: number;
    }): Promise<PaginatedResponse<InventoryStock>> {
        const response = await api.get('/admin/inventory', {
            params,
        });

        return response.data.data;
    },

    async adjustStock(payload: StockAdjustmentPayload) {
        const response = await api.post(
            '/admin/inventory/adjustments',
            payload
        );

        return response.data;
    },

    async getMovements(params: {
        warehouse_id?: number | '';
        product_variant_id?: number;
        type?: string;
        page?: number;
        per_page?: number;
    }): Promise<PaginatedResponse<StockMovement>> {
        const response = await api.get(
            '/admin/inventory/movements',
            { params }
        );

        return response.data.data;
    },
};

export default inventoryService;
