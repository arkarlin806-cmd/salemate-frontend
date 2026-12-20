import api from './api';

export interface Role {
    id: number;
    name: string;
    slug: string;
    description?: string | null;
}

export interface AdminUser {
    id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    created_at: string;
    roles: Role[];
    created_orders_count?: number;
    customer_profile?: {
        id: number;
        name: string;
        phone: string | null;
    } | null;
}

const userService = {
    async getAll(params?: {
        search?: string;
        role?: string;
        page?: number;
        per_page?: number;
    }) {
        const response = await api.get('/admin/users', { params });
        return response.data.data;
    },

    async getById(id: number) {
        const response = await api.get(`/admin/users/${id}`);
        return response.data.data as AdminUser;
    },

    async update(
        id: number,
        payload: { name: string; email: string }
    ) {
        const response = await api.put(
            `/admin/users/${id}`,
            payload
        );
        return response.data;
    },

    async getRoles() {
        const response = await api.get('/admin/roles');
        return response.data.data as Role[];
    },

    async syncRoles(id: number, role_ids: number[]) {
        const response = await api.put(
            `/admin/users/${id}/roles`,
            { role_ids }
        );
        return response.data;
    },
};

export default userService;