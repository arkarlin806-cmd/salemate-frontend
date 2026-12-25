
import api from './api';

export type SettingsGroup =
    | 'general'
    | 'orders'
    | 'notifications'
    | 'system';

export interface GeneralSettings {
    business_name: string;
    business_email: string;
    business_phone: string;
    business_address: string;
    business_description: string;
    logo: string | null;
}

export interface OrderSettings {
    require_customer_confirmation: boolean;
    allow_cod: boolean;
    allow_bank_transfer: boolean;
    allow_mobile_wallet: boolean;
    default_order_status: 'pending';
}

export interface NotificationSettings {
    new_order_notification: boolean;
    new_message_notification: boolean;
    failed_delivery_notification: boolean;
    email_notifications: boolean;
}

export interface SystemSettings {
    timezone: string;
    currency: 'MMK' | 'USD';
    date_format: 'd M Y' | 'Y-m-d' | 'd/m/Y';
    language: 'my' | 'en';
}

export interface AdminSettings {
    general: GeneralSettings;
    orders: OrderSettings;
    notifications: NotificationSettings;
    system: SystemSettings;
}

export type SettingsValues =
    | GeneralSettings
    | OrderSettings
    | NotificationSettings
    | SystemSettings;

interface ApiResponse<T> {
    success: boolean;
    message?: string;
    data: T;
}

const adminSettingsService = {
    async getAll() {
        return api.get<ApiResponse<AdminSettings>>(
            '/admin/settings'
        );
    },

    async getGroup<T extends SettingsValues>(
        group: SettingsGroup
    ) {
        return api.get<ApiResponse<T>>(
            `/admin/settings/${group}`
        );
    },

    async updateGroup<T extends SettingsValues>(
        group: SettingsGroup,
        values: T
    ) {
        return api.put<ApiResponse<T>>(
            `/admin/settings/${group}`,
            { values }
        );
    },
};

export default adminSettingsService;
export { adminSettingsService };