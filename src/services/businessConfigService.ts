
import api from './api';

export interface PublicBusinessConfig {
    general: {
        business_name: string;
        business_email: string;
        business_phone: string;
        business_address: string;
        business_description: string;
        logo: string | null;
    };

    system: {
        timezone: string;
        currency: 'MMK' | 'USD';
        date_format: 'd M Y' | 'Y-m-d' | 'd/m/Y';
        language: 'my' | 'en';
    };
}

interface ApiResponse {
    success: boolean;
    data: PublicBusinessConfig;
}

const businessConfigService = {
    getPublicConfig() {
        return api.get<ApiResponse>(
            '/storefront/business-config'
        );
    },
};

export default businessConfigService;
