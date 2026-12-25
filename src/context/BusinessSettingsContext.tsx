
import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from 'react';

import businessConfigService, {
    type PublicBusinessConfig,
} from '../services/businessConfigService';

const defaultSettings: PublicBusinessConfig = {
    general: {
        business_name: 'SaleMate',
        business_email: '',
        business_phone: '',
        business_address: '',
        business_description: '',
        logo: null,
    },
    system: {
        timezone: 'Asia/Yangon',
        currency: 'MMK',
        date_format: 'd M Y',
        language: 'my',
    },
};

interface BusinessSettingsContextType {
    settings: PublicBusinessConfig;
    loading: boolean;
    refreshSettings: () => Promise<void>;
    formatCurrency: (value: number | string) => string;
    formatDate: (value: string | Date) => string;
}

const BusinessSettingsContext =
    createContext<BusinessSettingsContextType | undefined>(
        undefined
    );

export function BusinessSettingsProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [settings, setSettings] =
        useState<PublicBusinessConfig>(defaultSettings);

    const [loading, setLoading] = useState(true);

    const refreshSettings = useCallback(async () => {
        try {
            const response =
                await businessConfigService.getPublicConfig();

            if (response.data?.success && response.data.data) {
                setSettings({
                    general: {
                        ...defaultSettings.general,
                        ...response.data.data.general,
                    },
                    system: {
                        ...defaultSettings.system,
                        ...response.data.data.system,
                    },
                });
            }
        } catch (error) {
            console.error(
                'Business settings loading failed:',
                error
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void refreshSettings();
    }, [refreshSettings]);

    const formatCurrency = useCallback(
        (value: number | string) => {
            const amount = Number(value || 0);

            const currency = settings.system.currency;

            const formatted = new Intl.NumberFormat('en-US', {
                minimumFractionDigits: currency === 'USD' ? 2 : 0,
                maximumFractionDigits: currency === 'USD' ? 2 : 0,
            }).format(amount);

            return currency === 'USD'
                ? `$${formatted}`
                : `${formatted} MMK`;
        },
        [settings.system.currency]
    );

    const formatDate = useCallback(
        (value: string | Date) => {
            const date = new Date(value);

            if (Number.isNaN(date.getTime())) {
                return '';
            }

            const timezone = settings.system.timezone;
            const format = settings.system.date_format;

            if (format === 'Y-m-d') {
                const parts = new Intl.DateTimeFormat('en-CA', {
                    timeZone: timezone,
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                }).formatToParts(date);

                const get = (type: string) =>
                    parts.find((part) => part.type === type)?.value ?? '';

                return `${get('year')}-${get('month')}-${get('day')}`;
            }

            if (format === 'd/m/Y') {
                return new Intl.DateTimeFormat('en-GB', {
                    timeZone: timezone,
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                }).format(date);
            }

            return new Intl.DateTimeFormat('en-GB', {
                timeZone: timezone,
                day: '2-digit',
                month: 'short',
                year: 'numeric',
            }).format(date);
        },
        [settings.system.timezone, settings.system.date_format]
    );

    const contextValue = useMemo(
        () => ({
            settings,
            loading,
            refreshSettings,
            formatCurrency,
            formatDate,
        }),
        [
            settings,
            loading,
            refreshSettings,
            formatCurrency,
            formatDate,
        ]
    );

    return (
        <BusinessSettingsContext.Provider value={contextValue}>
            {children}
        </BusinessSettingsContext.Provider>
    );
}

export function useBusinessSettings() {
    const context = useContext(BusinessSettingsContext);

    if (!context) {
        throw new Error(
            'useBusinessSettings must be used inside BusinessSettingsProvider'
        );
    }

    return context;
}
