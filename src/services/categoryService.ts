
// import api from './api';

// export interface Category {
//     id: number;
//     name: string;
//     slug: string;
//     description: string | null;
//     parent_id: number | null;
//     image: string | null;
//     is_active: boolean;
//     sort_order: number;
//     products_count?: number;
//     parent?: {
//         id: number;
//         name: string;
//     } | null;
//     children?: Category[];
//     created_at: string;
// }

// export interface CategoryForm {
//     name: string;
//     description: string;
//     parent_id: string;
//     image: File | null;
//     is_active: boolean;
//     sort_order: number;
// }

// const categoryService = {
//     async getAll(params: {
//         search?: string;
//         status?: string;
//         page?: number;
//     } = {}) {
//         const response = await api.get('/api/admin/categories', { params });
//         return response.data;
//     },

//     async getById(id: number) {
//         const response = await api.get(`/api/admin/categories/${id}`);
//         return response.data;
//     },

//     async create(data: CategoryForm) {
//         const formData = this.toFormData(data);
//         const response = await api.post('/api/admin/categories', formData);
//         return response.data;
//     },

//     async update(id: number, data: CategoryForm) {
//         const formData = this.toFormData(data);
//         const response = await api.post(
//             `/api/admin/categories/${id}`,
//             formData
//         );
//         return response.data;
//     },

//     async delete(id: number) {
//         const response = await api.delete(`/api/admin/categories/${id}`);
//         return response.data;
//     },

//     toFormData(data: CategoryForm) {
//         const formData = new FormData();

//         formData.append('name', data.name);
//         formData.append('description', data.description);
//         formData.append('parent_id', data.parent_id);
//         formData.append('is_active', data.is_active ? '1' : '0');
//         formData.append('sort_order', String(data.sort_order));

//         if (data.image) {
//             formData.append('image', data.image);
//         }

//         return formData;
//     },
// };

// export default categoryService;
import api from './api';
export interface CategoryForm {
    name: string;
    description: string;
    parent_id: string;
    image: File | null;
    is_active: boolean;
    sort_order: number;
}
export interface Category {
    id: number;
    name: string;
    slug: string;
    description: string | null;
    parent_id: number | null;
    image: string | null;
    is_active: boolean;
    sort_order: number;
    products_count?: number;
    parent?: {
        id: number;
        name: string;
    } | null;
    children?: Category[];
    created_at: string;
}
const categoryService = {
    async getAll(params: {
        search?: string;
        status?: string;
        page?: number;
    } = {}) {
        const response = await api.get('/admin/categories', { params });
        return response.data;
    },

    async getById(id: number) {
        const response = await api.get(`/admin/categories/${id}`);
        return response.data;
    },

    async create(data: CategoryForm) {
        const formData = this.toFormData(data);
        const response = await api.post('/admin/categories', formData);
        return response.data;
    },

    async update(id: number, data: CategoryForm) {
        const formData = this.toFormData(data);
        const response = await api.post(`/admin/categories/${id}`, formData);
        return response.data;
    },

    async delete(id: number) {
        const response = await api.delete(`/admin/categories/${id}`);
        return response.data;
    },

    toFormData(data: CategoryForm) {
        const formData = new FormData();
    
        formData.append('name', data.name);
        formData.append('description', data.description);
        formData.append('parent_id', data.parent_id);
        formData.append('is_active', data.is_active ? '1' : '0');
        formData.append('sort_order', String(data.sort_order));
    
        if (data.image instanceof File) {
            formData.append('image', data.image);
        }
    
        return formData;
    },
};

export default categoryService;