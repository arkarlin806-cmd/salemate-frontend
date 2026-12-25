
import { useCallback, useEffect, useState } from 'react';

import {
    Building2,
    ShoppingCart,
    Bell,
    Settings as SettingsIcon,
    Save,
    RefreshCw,
    Loader2,
    CheckCircle2,
    AlertCircle,
    Globe,
    Mail,
    Phone,
    MapPin,
    Languages,
    Clock,
    Wallet,
    ShieldCheck,
} from 'lucide-react';

import adminSettingsService, {
    type SettingsGroup,
    type GeneralSettings,
    type OrderSettings,
    type NotificationSettings,
    type SystemSettings,
} from '../../../services/adminSettingsService';

type TabItem = {
    id: SettingsGroup;
    label: string;
    description: string;
    icon: typeof Building2;
};

const tabs: TabItem[] = [
    {
        id: 'general',
        label: 'General',
        description: 'Business information',
        icon: Building2,
    },
    {
        id: 'orders',
        label: 'Orders',
        description: 'Order and payment rules',
        icon: ShoppingCart,
    },
    {
        id: 'notifications',
        label: 'Notifications',
        description: 'Alert preferences',
        icon: Bell,
    },
    {
        id: 'system',
        label: 'System',
        description: 'Language and regional settings',
        icon: SettingsIcon,
    },
];

const initialGeneral: GeneralSettings = {
    business_name: 'SaleMate',
    business_email: '',
    business_phone: '',
    business_address: '',
    business_description: '',
    logo: null,
};

const initialOrders: OrderSettings = {
    require_customer_confirmation: true,
    allow_cod: true,
    allow_bank_transfer: true,
    allow_mobile_wallet: true,
    default_order_status: 'pending',
};

const initialNotifications: NotificationSettings = {
    new_order_notification: true,
    new_message_notification: true,
    failed_delivery_notification: true,
    email_notifications: false,
};

const initialSystem: SystemSettings = {
    timezone: 'Asia/Yangon',
    currency: 'MMK',
    date_format: 'd M Y',
    language: 'my',
};

export default function AdminSettings() {
    const [activeTab, setActiveTab] =
        useState<SettingsGroup>('general');

    const [general, setGeneral] =
        useState<GeneralSettings>(initialGeneral);

    const [orders, setOrders] =
        useState<OrderSettings>(initialOrders);

    const [notifications, setNotifications] =
        useState<NotificationSettings>(initialNotifications);

    const [system, setSystem] =
        useState<SystemSettings>(initialSystem);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [notice, setNotice] = useState<{
        type: 'success' | 'error';
        message: string;
    } | null>(null);

    const loadSettings = useCallback(async () => {
        setLoading(true);
        setNotice(null);

        try {
            const response = await adminSettingsService.getAll();

            const data = response.data.data;

            setGeneral({
                ...initialGeneral,
                ...data.general,
            });

            setOrders({
                ...initialOrders,
                ...data.orders,
            });

            setNotifications({
                ...initialNotifications,
                ...data.notifications,
            });

            setSystem({
                ...initialSystem,
                ...data.system,
            });
        } catch (error: any) {
            setNotice({
                type: 'error',
                message:
                    error?.response?.data?.message ??
                    'Settings ကို ရယူလို့မရပါ။',
            });
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadSettings();
    }, [loadSettings]);

    const saveSettings = async () => {
        if (saving) return;

        setSaving(true);
        setNotice(null);

        try {
            let response;

            switch (activeTab) {
                case 'general':
                    response =
                        await adminSettingsService.updateGroup(
                            'general',
                            general
                        );

                    setGeneral({
                        ...initialGeneral,
                        ...response.data.data,
                    });
                    break;

                case 'orders':
                    response =
                        await adminSettingsService.updateGroup(
                            'orders',
                            orders
                        );

                    setOrders({
                        ...initialOrders,
                        ...response.data.data,
                    });
                    break;

                case 'notifications':
                    response =
                        await adminSettingsService.updateGroup(
                            'notifications',
                            notifications
                        );

                    setNotifications({
                        ...initialNotifications,
                        ...response.data.data,
                    });
                    break;

                case 'system':
                    response =
                        await adminSettingsService.updateGroup(
                            'system',
                            system
                        );

                    setSystem({
                        ...initialSystem,
                        ...response.data.data,
                    });
                    break;
            }

            setNotice({
                type: 'success',
                message:
                    response?.data?.message ??
                    'Settings saved successfully.',
            });
        } catch (error: any) {
            setNotice({
                type: 'error',
                message:
                    error?.response?.data?.message ??
                    'Settings သိမ်းဆည်းလို့မရပါ။',
            });
        } finally {
            setSaving(false);
        }
    };

    const renderToggle = (
        label: string,
        description: string,
        checked: boolean,
        onChange: (value: boolean) => void
    ) => (
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-4 last:border-0">
            <div className="min-w-0">
                <p className="text-sm font-bold text-slate-800">
                    {label}
                </p>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                    {description}
                </p>
            </div>

            <button
                type="button"
                role="switch"
                aria-checked={checked}
                onClick={() => onChange(!checked)}
                className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    checked ? 'bg-indigo-600' : 'bg-slate-300'
                }`}
            >
                <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all ${
                        checked ? 'left-6' : 'left-1'
                    }`}
                />
            </button>
        </div>
    );

    const inputClass =
        'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50';

    const labelClass =
        'text-xs font-bold uppercase tracking-wide text-slate-500';

    const activeTabItem = tabs.find(
        (tab) => tab.id === activeTab
    )!;

    return (
        <div className="min-h-screen bg-slate-50 p-4 md:p-7">
            <div className="mx-auto max-w-7xl space-y-6">

                {/* Page Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-indigo-600">
                            <SettingsIcon size={17} />
                            Administration
                        </div>

                        <h1 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
                            Admin Settings
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Manage your SaleMate business configuration.
                        </p>
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={() => void loadSettings()}
                            disabled={loading || saving}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-bold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? 'animate-spin' : ''}
                            />
                            Refresh
                        </button>

                        <button
                            type="button"
                            onClick={() => void saveSettings()}
                            disabled={loading || saving}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {saving ? (
                                <Loader2
                                    size={16}
                                    className="animate-spin"
                                />
                            ) : (
                                <Save size={16} />
                            )}
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </div>
                </div>

                {/* Notice */}
                {notice && (
                    <div
                        className={`flex items-center gap-3 rounded-xl border p-4 text-sm ${
                            notice.type === 'success'
                                ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                                : 'border-red-200 bg-red-50 text-red-700'
                        }`}
                    >
                        {notice.type === 'success' ? (
                            <CheckCircle2 size={18} />
                        ) : (
                            <AlertCircle size={18} />
                        )}

                        <span>{notice.message}</span>

                        <button
                            type="button"
                            onClick={() => setNotice(null)}
                            className="ml-auto font-bold"
                        >
                            ×
                        </button>
                    </div>
                )}

                {/* Main Layout */}
                <div className="grid gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">

                    {/* Settings Navigation */}
                    <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                        <p className="px-3 pb-3 pt-2 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
                            Settings Menu
                        </p>

                        <div className="grid grid-cols-2 gap-2 lg:grid-cols-1">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const active = activeTab === tab.id;

                                return (
                                    <button
                                        key={tab.id}
                                        type="button"
                                        onClick={() => {
                                            setActiveTab(tab.id);
                                            setNotice(null);
                                        }}
                                        className={`flex items-center gap-3 rounded-xl p-3 text-left transition ${
                                            active
                                                ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-100'
                                                : 'text-slate-600 hover:bg-slate-50'
                                        }`}
                                    >
                                        <span
                                            className={`rounded-lg p-2 ${
                                                active
                                                    ? 'bg-white text-indigo-600'
                                                    : 'bg-slate-100 text-slate-500'
                                            }`}
                                        >
                                            <Icon size={18} />
                                        </span>

                                        <span className="min-w-0">
                                            <span className="block text-sm font-bold">
                                                {tab.label}
                                            </span>

                                            <span className="hidden text-[10px] text-slate-400 sm:block">
                                                {tab.description}
                                            </span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-4 hidden rounded-xl bg-slate-50 p-3 lg:block">
                            <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                <ShieldCheck
                                    size={16}
                                    className="text-emerald-600"
                                />
                                Admin Access
                            </div>

                            <p className="mt-1 text-[10px] leading-5 text-slate-500">
                                Only authorized administrators can modify these settings.
                            </p>
                        </div>
                    </aside>

                    {/* Settings Content */}
                    <main className="min-w-0 rounded-2xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex items-center gap-3 border-b border-slate-100 p-5 md:p-6">
                            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                                <activeTabItem.icon size={21} />
                            </div>

                            <div>
                                <h2 className="text-lg font-black text-slate-900">
                                    {activeTabItem.label} Settings
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                    {activeTabItem.description}
                                </p>
                            </div>
                        </div>

                        {loading ? (
                            <div className="flex min-h-80 items-center justify-center gap-3 text-sm text-slate-400">
                                <Loader2
                                    size={20}
                                    className="animate-spin"
                                />
                                Loading settings...
                            </div>
                        ) : (
                            <div className="space-y-6 p-5 md:p-7">

                                {/* GENERAL */}
                                {activeTab === 'general' && (
                                    <>
                                        <div>
                                            <h3 className="font-black text-slate-900">
                                                Business Information
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Your business profile and contact information.
                                            </p>
                                        </div>

                                        <div className="grid gap-5 md:grid-cols-2">
                                            <label>
                                                <span className={labelClass}>
                                                    Business Name *
                                                </span>

                                                <input
                                                    value={general.business_name}
                                                    onChange={(e) =>
                                                        setGeneral({
                                                            ...general,
                                                            business_name: e.target.value,
                                                        })
                                                    }
                                                    maxLength={150}
                                                    className={inputClass}
                                                    placeholder="SaleMate"
                                                />
                                            </label>

                                            <label>
                                                <span className={labelClass}>
                                                    <Mail size={13} className="mr-1 inline" />
                                                    Business Email
                                                </span>

                                                <input
                                                    type="email"
                                                    value={general.business_email}
                                                    onChange={(e) =>
                                                        setGeneral({
                                                            ...general,
                                                            business_email: e.target.value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                    placeholder="business@example.com"
                                                />
                                            </label>

                                            <label>
                                                <span className={labelClass}>
                                                    <Phone size={13} className="mr-1 inline" />
                                                    Phone Number
                                                </span>

                                                <input
                                                    value={general.business_phone}
                                                    onChange={(e) =>
                                                        setGeneral({
                                                            ...general,
                                                            business_phone: e.target.value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                    placeholder="+95..."
                                                />
                                            </label>

                                            <label>
                                                <span className={labelClass}>
                                                    <MapPin size={13} className="mr-1 inline" />
                                                    Business Address
                                                </span>

                                                <input
                                                    value={general.business_address}
                                                    onChange={(e) =>
                                                        setGeneral({
                                                            ...general,
                                                            business_address: e.target.value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                    placeholder="Yangon, Myanmar"
                                                />
                                            </label>
                                        </div>

                                        <label className="block">
                                            <span className={labelClass}>
                                                Business Description
                                            </span>

                                            <textarea
                                                rows={4}
                                                maxLength={2000}
                                                value={general.business_description}
                                                onChange={(e) =>
                                                    setGeneral({
                                                        ...general,
                                                        business_description: e.target.value,
                                                    })
                                                }
                                                className={inputClass}
                                                placeholder="Describe your business..."
                                            />
                                        </label>
                                    </>
                                )}

                                {/* ORDERS */}
                                {activeTab === 'orders' && (
                                    <>
                                        <div>
                                            <h3 className="font-black text-slate-900">
                                                Order Preferences
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Configure customer confirmation and payment preferences.
                                            </p>
                                        </div>

                                        {renderToggle(
                                            'Customer Confirmation',
                                            'Require customers to confirm their order before it is finalized.',
                                            orders.require_customer_confirmation,
                                            (value) => setOrders({
                                                ...orders,
                                                require_customer_confirmation: value,
                                            })
                                        )}

                                        {renderToggle(
                                            'Cash on Delivery',
                                            'Allow customers to select COD as a payment preference.',
                                            orders.allow_cod,
                                            (value) => setOrders({
                                                ...orders,
                                                allow_cod: value,
                                            })
                                        )}

                                        {renderToggle(
                                            'Bank Transfer',
                                            'Allow bank transfer as a payment preference.',
                                            orders.allow_bank_transfer,
                                            (value) => setOrders({
                                                ...orders,
                                                allow_bank_transfer: value,
                                            })
                                        )}

                                        {renderToggle(
                                            'Mobile Wallet',
                                            'Allow supported mobile wallet payment preferences.',
                                            orders.allow_mobile_wallet,
                                            (value) => setOrders({
                                                ...orders,
                                                allow_mobile_wallet: value,
                                            })
                                        )}

                                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-800">
                                            <strong>Important:</strong> These preferences do not activate automated order creation or payment verification. Your existing order workflow remains unchanged.
                                        </div>
                                    </>
                                )}

                                {/* NOTIFICATIONS */}
                                {activeTab === 'notifications' && (
                                    <>
                                        <div>
                                            <h3 className="font-black text-slate-900">
                                                Notification Preferences
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Choose which events should generate notifications.
                                            </p>
                                        </div>

                                        {renderToggle(
                                            'New Order',
                                            'Notify administrators when a new order is created.',
                                            notifications.new_order_notification,
                                            (value) => setNotifications({
                                                ...notifications,
                                                new_order_notification: value,
                                            })
                                        )}

                                        {renderToggle(
                                            'New Customer Message',
                                            'Notify administrators about incoming customer messages.',
                                            notifications.new_message_notification,
                                            (value) => setNotifications({
                                                ...notifications,
                                                new_message_notification: value,
                                            })
                                        )}

                                        {renderToggle(
                                            'Failed Delivery',
                                            'Notify administrators when a message delivery fails.',
                                            notifications.failed_delivery_notification,
                                            (value) => setNotifications({
                                                ...notifications,
                                                failed_delivery_notification: value,
                                            })
                                        )}

                                        {renderToggle(
                                            'Email Notifications',
                                            'Enable email notification preference.',
                                            notifications.email_notifications,
                                            (value) => setNotifications({
                                                ...notifications,
                                                email_notifications: value,
                                            })
                                        )}
                                    </>
                                )}

                                {/* SYSTEM */}
                                {activeTab === 'system' && (
                                    <>
                                        <div>
                                            <h3 className="font-black text-slate-900">
                                                Regional Preferences
                                            </h3>

                                            <p className="mt-1 text-xs text-slate-500">
                                                Configure the application language, currency and timezone.
                                            </p>
                                        </div>

                                        <div className="grid gap-5 md:grid-cols-2">
                                            <label>
                                                <span className={labelClass}>
                                                    <Clock size={13} className="mr-1 inline" />
                                                    Timezone
                                                </span>

                                                <select
                                                    value={system.timezone}
                                                    onChange={(e) =>
                                                        setSystem({
                                                            ...system,
                                                            timezone: e.target.value,
                                                        })
                                                    }
                                                    className={inputClass}
                                                >
                                                    <option value="Asia/Yangon">
                                                        Myanmar (Yangon)
                                                    </option>
                                                    <option value="Asia/Bangkok">
                                                        Bangkok
                                                    </option>
                                                    <option value="UTC">
                                                        UTC
                                                    </option>
                                                </select>
                                            </label>

                                            <label>
                                                <span className={labelClass}>
                                                    <Wallet size={13} className="mr-1 inline" />
                                                    Currency
                                                </span>

                                                <select
                                                    value={system.currency}
                                                    onChange={(e) =>
                                                        setSystem({
                                                            ...system,
                                                            currency: e.target.value as SystemSettings['currency'],
                                                        })
                                                    }
                                                    className={inputClass}
                                                >
                                                    <option value="MMK">
                                                        MMK - Myanmar Kyat
                                                    </option>
                                                    <option value="USD">
                                                        USD - US Dollar
                                                    </option>
                                                </select>
                                            </label>

                                            <label>
                                                <span className={labelClass}>
                                                    Date Format
                                                </span>

                                                <select
                                                    value={system.date_format}
                                                    onChange={(e) =>
                                                        setSystem({
                                                            ...system,
                                                            date_format: e.target.value as SystemSettings['date_format'],
                                                        })
                                                    }
                                                    className={inputClass}
                                                >
                                                    <option value="d M Y">
                                                        25 Dec 2026
                                                    </option>
                                                    <option value="Y-m-d">
                                                        2026-12-25
                                                    </option>
                                                    <option value="d/m/Y">
                                                        25/12/2026
                                                    </option>
                                                </select>
                                            </label>

                                            <label>
                                                <span className={labelClass}>
                                                    <Languages size={13} className="mr-1 inline" />
                                                    Language
                                                </span>

                                                <select
                                                    value={system.language}
                                                    onChange={(e) =>
                                                        setSystem({
                                                            ...system,
                                                            language: e.target.value as SystemSettings['language'],
                                                        })
                                                    }
                                                    className={inputClass}
                                                >
                                                    <option value="my">
                                                        Myanmar
                                                    </option>
                                                    <option value="en">
                                                        English
                                                    </option>
                                                </select>
                                            </label>
                                        </div>

                                        <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-xs leading-5 text-indigo-800">
                                            <Globe size={16} className="mb-2" />
                                            Myanmar business default: Asia/Yangon, MMK.
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        {/* Bottom Save */}
                        {!loading && (
                            <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 p-4 md:px-7">
                                <p className="text-xs text-slate-400">
                                    Editing: {activeTabItem.label}
                                </p>

                                <button
                                    type="button"
                                    onClick={() => void saveSettings()}
                                    disabled={saving}
                                    className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-xs font-bold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {saving ? (
                                        <Loader2
                                            size={15}
                                            className="animate-spin"
                                        />
                                    ) : (
                                        <Save size={15} />
                                    )}
                                    Save {activeTabItem.label}
                                </button>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
}