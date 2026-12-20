import api from './api';

export interface CustomerAddress {
    id: number;
    customer_id?: number;
    label: string | null;
    recipient_name: string;
    phone: string;
    region: string | null;
    township: string;
    city: string | null;
    address_line: string;
    landmark: string | null;
    postal_code: string | null;
    country: string;
    is_default: boolean;
}

export interface CustomerOrder {
    id: number;
    order_number: string;
    channel: string;
    total_amount: string | number;
    currency: string;
    status: string;
    payment_status: string;
    created_at: string;
}

export interface Customer {
    id: number;
    user_id: number | null;
    name: string;
    email: string | null;
    phone: string | null;
    notes: string | null;
    status: 'active' | 'inactive' | 'blocked';
    addresses?: CustomerAddress[];
    default_address?: CustomerAddress | null;
    orders?: CustomerOrder[];
    orders_count?: number;
    user?: {
        id: number;
        name: string;
        email: string;
        email_verified_at: string | null;
    } | null;
    created_at: string;
}

export interface PaginatedResponse<T> {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

export interface CustomerPayload {
    name: string;
    email: string | null;
    phone: string | null;
    notes: string | null;
    status: string;
    addresses?: Omit<CustomerAddress, 'id'>[] & {
        id?: number;
    }[];
}

const customerService = {
    async getAll(params?: {
        search?: string;
        status?: string;
        page?: number;
        per_page?: number;
    }) {
        const response = await api.get('/admin/customers', { params });
        return response.data.data as PaginatedResponse<Customer>;
    },

    async getById(id: number) {
        const response = await api.get(`/admin/customers/${id}`);
        return response.data.data as Customer;
    },

    async update(id: number, payload: CustomerPayload) {
        const response = await api.put(
            `/admin/customers/${id}`,
            payload
        );
        return response.data;
    },

    async delete(id: number) {
        const response = await api.delete(`/admin/customers/${id}`);
        return response.data;
    },
};

export default customerService;