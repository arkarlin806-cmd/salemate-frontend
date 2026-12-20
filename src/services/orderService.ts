// import api from '../lib/axios';
// import axios from 'axios';
import api from '../services/api';


export interface Order {
    id: number;
    order_number: string;
    customer_name: string;
    customer_phone: string;
    total: number;
    currency: string;
    status: string;
    payment_status: string;
    created_at: string;
}

export interface OrderResponse {
    success: boolean;
    message?: string;
    data: Order[] | Order;
}
const orderService = {
    // User Orders
    getAll: () => api.get('/orders'),

    getById: (id: number) => api.get(`/orders/${id}`),

    confirm: (id: number) =>
        api.post(`/orders/${id}/confirm`, {
            customer_confirmed: true,
        }),

    cancel: (id: number) =>
        api.post(`/orders/${id}/cancel`),

    // Admin Orders
    getAdminAll: (params?: { page?: number }) =>
        api.get('/admin/orders', { params }),

    getAdminById: (id: number) =>
        api.get(`/admin/orders/${id}`),

    updatePayment: (
        orderId: number,
        paymentId: number,
        data: {
            status: string;
            transaction_reference?: string;
            failure_reason?: string;
        }
    ) =>
        api.patch(
            `/admin/orders/${orderId}/payments/${paymentId}`,
            data
        ),

    updateShipment: (
        orderId: number,
        shipmentId: number,
        data: {
            tracking_number?: string;
            status: string;
            delivery_note?: string;
        }
    ) =>
        api.patch(
            `/admin/orders/${orderId}/shipments/${shipmentId}`,
            data
        ),
};

export default orderService;