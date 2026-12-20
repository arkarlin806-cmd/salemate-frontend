
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import Swal from 'sweetalert2';

import deliveryRateService from '../../services/deliveryRateService';

import type {
    DeliveryRate,
    DeliveryRatePayload,
    DeliveryRateServiceOption,
    DeliveryRateTownshipOption,
} from '../../services/deliveryRateService';

const initialForm: DeliveryRatePayload = {
    delivery_service_id: 0,
    delivery_township_id: 0,
    base_fee: 0,
    additional_weight_fee: 0,
    free_delivery_minimum: null,
    estimated_days_min: 1,
    estimated_days_max: 3,
    is_active: true,
};

const money = (value: number | string | null) => {
    if (value === null || value === '') return '-';

    return Number(value).toLocaleString('en-US') + ' MMK';
};

export default function DeliveryRates() {
    const [rates, setRates] = useState<DeliveryRate[]>([]);
    const [services, setServices] = useState<DeliveryRateServiceOption[]>([]);
    const [townships, setTownships] = useState<DeliveryRateTownshipOption[]>([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState('');
    const [serviceFilter, setServiceFilter] = useState('');
    const [townshipFilter, setTownshipFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [modalOpen, setModalOpen] = useState(false);
    const [editingRate, setEditingRate] = useState<DeliveryRate | null>(null);
    const [form, setForm] = useState<DeliveryRatePayload>(initialForm);

    const loadOptions = useCallback(async () => {
        const result = await deliveryRateService.getOptions();

        setServices(result.services);
        setTownships(result.townships);
    }, []);

    const loadRates = useCallback(async () => {
        setLoading(true);

        try {
            const result = await deliveryRateService.getRates({
                search: search || undefined,
                delivery_service_id: serviceFilter
                    ? Number(serviceFilter)
                    : undefined,
                delivery_township_id: townshipFilter
                    ? Number(townshipFilter)
                    : undefined,
                status: statusFilter || undefined,
                page,
                per_page: 15,
            });

            setRates(result.data);
            setLastPage(result.last_page);
            setTotal(result.total);
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Delivery Rates ရယူမရပါ။',
                'error'
            );
        } finally {
            setLoading(false);
        }
    }, [search, serviceFilter, townshipFilter, statusFilter, page]);

    useEffect(() => {
        loadOptions().catch((error: any) => {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Options ရယူမရပါ။',
                'error'
            );
        });
    }, [loadOptions]);

    useEffect(() => {
        loadRates();
    }, [loadRates]);

    const openCreateModal = () => {
        setEditingRate(null);
        setForm({
            ...initialForm,
            delivery_service_id: services[0]?.id ?? 0,
            delivery_township_id: townships[0]?.id ?? 0,
        });
        setModalOpen(true);
    };

    const openEditModal = (rate: DeliveryRate) => {
        setEditingRate(rate);

        setForm({
            delivery_service_id: rate.delivery_service_id,
            delivery_township_id: rate.delivery_township_id,
            base_fee: Number(rate.base_fee),
            additional_weight_fee: Number(rate.additional_weight_fee),
            free_delivery_minimum:
                rate.free_delivery_minimum === null
                    ? null
                    : Number(rate.free_delivery_minimum),
            estimated_days_min: rate.estimated_days_min,
            estimated_days_max: rate.estimated_days_max,
            is_active: rate.is_active,
        });

        setModalOpen(true);
    };

    const updateField = <K extends keyof DeliveryRatePayload>(
        key: K,
        value: DeliveryRatePayload[K]
    ) => {
        setForm((previous) => ({
            ...previous,
            [key]: value,
        }));
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!form.delivery_service_id || !form.delivery_township_id) {
            Swal.fire('သတိပြုရန်', 'Service နဲ့ Township ရွေးချယ်ပါ။', 'warning');
            return;
        }

        if (form.estimated_days_max < form.estimated_days_min) {
            Swal.fire(
                'သတိပြုရန်',
                'အများဆုံးပို့ဆောင်ရက်သည် အနည်းဆုံးရက်ထက် မငယ်ရပါ။',
                'warning'
            );
            return;
        }

        setSaving(true);

        try {
            if (editingRate) {
                await deliveryRateService.updateRate(editingRate.id, form);
            } else {
                await deliveryRateService.createRate(form);
            }

            setModalOpen(false);

            await Swal.fire({
                icon: 'success',
                title: 'အောင်မြင်ပါသည်',
                text: editingRate
                    ? 'Delivery Rate ပြင်ဆင်ပြီးပါပြီ။'
                    : 'Delivery Rate အသစ်ထည့်ပြီးပါပြီ။',
                timer: 1500,
                showConfirmButton: false,
            });

            await loadRates();
        } catch (error: any) {
            const errors = error.response?.data?.errors;

            const firstError = errors
                ? Object.values(errors).flat()[0]
                : null;

            Swal.fire(
                'မအောင်မြင်ပါ',
                String(
                    firstError ||
                    error.response?.data?.message ||
                    'လုပ်ဆောင်မှု မအောင်မြင်ပါ။'
                ),
                'error'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleToggle = async (rate: DeliveryRate) => {
        const result = await Swal.fire({
            title: 'Status ပြောင်းမလား?',
            text: `${rate.delivery_service.name} - ${rate.township.township}`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'ပြောင်းမည်',
            cancelButtonText: 'မလုပ်တော့ပါ',
        });

        if (!result.isConfirmed) return;

        try {
            await deliveryRateService.toggleStatus(rate.id);
            await loadRates();
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Status ပြောင်းမရပါ။',
                'error'
            );
        }
    };

    const handleDelete = async (rate: DeliveryRate) => {
        const result = await Swal.fire({
            title: 'ဖျက်မှာ သေချာပါသလား?',
            text: `${rate.delivery_service.name} - ${rate.township.township} Rate ကို ဖျက်ပါမည်။`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            confirmButtonText: 'ဖျက်မည်',
            cancelButtonText: 'မဖျက်တော့ပါ',
        });

        if (!result.isConfirmed) return;

        try {
            await deliveryRateService.deleteRate(rate.id);

            await Swal.fire({
                icon: 'success',
                title: 'ဖျက်ပြီးပါပြီ',
                timer: 1200,
                showConfirmButton: false,
            });

            await loadRates();
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'ဖျက်မရပါ။',
                'error'
            );
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-7xl space-y-6">

                {/* Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm font-semibold text-indigo-600">
                            DELIVERY MANAGEMENT
                        </p>
                        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
                            Delivery Rates
                        </h1>
                        <p className="mt-2 text-sm text-slate-500">
                            Service နဲ့ Township အလိုက် ပို့ဆောင်ခများကို စီမံပါ။
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        disabled={!services.length || !townships.length}
                        className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        + Add Delivery Rate
                    </button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">Total Rates</p>
                        <p className="mt-2 text-3xl font-bold text-slate-900">
                            {total.toLocaleString()}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">Active on this page</p>
                        <p className="mt-2 text-3xl font-bold text-emerald-600">
                            {rates.filter((rate) => rate.is_active).length}
                        </p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                        <p className="text-sm text-slate-500">Inactive on this page</p>
                        <p className="mt-2 text-3xl font-bold text-rose-600">
                            {rates.filter((rate) => !rate.is_active).length}
                        </p>
                    </div>
                </div>

                {/* Filters */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                        <input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Service / Township ရှာရန်..."
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                        />

                        <select
                            value={serviceFilter}
                            onChange={(e) => {
                                setServiceFilter(e.target.value);
                                setPage(1);
                            }}
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                        >
                            <option value="">All Delivery Services</option>
                            {services.map((service) => (
                                <option key={service.id} value={service.id}>
                                    {service.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={townshipFilter}
                            onChange={(e) => {
                                setTownshipFilter(e.target.value);
                                setPage(1);
                            }}
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                        >
                            <option value="">All Townships</option>
                            {townships.map((township) => (
                                <option key={township.id} value={township.id}>
                                    {township.township} - {township.region}
                                </option>
                            ))}
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                            className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                        >
                            <option value="">All Status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                        <h2 className="font-bold text-slate-900">
                            Delivery Rate List
                        </h2>
                        <span className="text-sm text-slate-500">
                            {total} records
                        </span>
                    </div>

                    {loading ? (
                        <div className="p-12 text-center text-slate-500">
                            Loading delivery rates...
                        </div>
                    ) : rates.length === 0 ? (
                        <div className="p-12 text-center">
                            <div className="text-4xl">🚚</div>
                            <p className="mt-3 font-semibold text-slate-700">
                                Delivery Rate မရှိသေးပါ။
                            </p>
                            <p className="mt-1 text-sm text-slate-500">
                                Service နဲ့ Township တွဲပြီး Rate အသစ်ထည့်ပါ။
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full min-w-[1050px] text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                                        <tr>
                                            <th className="px-5 py-4">Delivery Service</th>
                                            <th className="px-5 py-4">Township</th>
                                            <th className="px-5 py-4">Base Fee</th>
                                            <th className="px-5 py-4">Additional Weight</th>
                                            <th className="px-5 py-4">Free Delivery</th>
                                            <th className="px-5 py-4">Estimated Days</th>
                                            <th className="px-5 py-4">Status</th>
                                            <th className="px-5 py-4 text-right">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-slate-100">
                                        {rates.map((rate) => (
                                            <tr key={rate.id} className="hover:bg-slate-50">
                                                <td className="px-5 py-4">
                                                    <p className="font-semibold text-slate-900">
                                                        {rate.delivery_service?.name || '-'}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {rate.delivery_service?.code || ''}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <p className="font-medium text-slate-800">
                                                        {rate.township?.township || '-'}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {rate.township?.region || ''}
                                                    </p>
                                                </td>

                                                <td className="px-5 py-4 font-semibold text-slate-900">
                                                    {money(rate.base_fee)}
                                                </td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    {money(rate.additional_weight_fee)}
                                                </td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    {money(rate.free_delivery_minimum)}
                                                </td>

                                                <td className="px-5 py-4 text-slate-600">
                                                    {rate.estimated_days_min} - {rate.estimated_days_max} days
                                                </td>

                                                <td className="px-5 py-4">
                                                    <button
                                                        onClick={() => handleToggle(rate)}
                                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                            rate.is_active
                                                                ? 'bg-emerald-100 text-emerald-700'
                                                                : 'bg-slate-100 text-slate-600'
                                                        }`}
                                                    >
                                                        {rate.is_active ? 'Active' : 'Inactive'}
                                                    </button>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <div className="flex justify-end gap-2">
                                                        <button
                                                            onClick={() => openEditModal(rate)}
                                                            className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                                                        >
                                                            Edit
                                                        </button>

                                                        <button
                                                            onClick={() => handleDelete(rate)}
                                                            className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination */}
                            <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                <p className="text-sm text-slate-500">
                                    Page {page} of {lastPage} · {total} total
                                </p>

                                <div className="flex gap-2">
                                    <button
                                        disabled={page <= 1}
                                        onClick={() => setPage((p) => p - 1)}
                                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40"
                                    >
                                        Previous
                                    </button>

                                    <button
                                        disabled={page >= lastPage}
                                        onClick={() => setPage((p) => p + 1)}
                                        className="rounded-lg border border-slate-200 px-4 py-2 text-sm disabled:opacity-40"
                                    >
                                        Next
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>

            {/* Create / Edit Modal */}
            {modalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4">
                    <div className="my-auto w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">
                                    {editingRate ? 'Edit Delivery Rate' : 'Add Delivery Rate'}
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    ပို့ဆောင်ခနဲ့ သတ်မှတ်ချက်များ ဖြည့်ပါ။
                                </p>
                            </div>

                            <button
                                onClick={() => setModalOpen(false)}
                                className="rounded-lg px-3 py-2 text-xl text-slate-400 hover:bg-slate-100"
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-5 p-6">
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Delivery Service *
                                    </label>
                                    <select
                                        required
                                        value={form.delivery_service_id || ''}
                                        onChange={(e) => updateField(
                                            'delivery_service_id',
                                            Number(e.target.value)
                                        )}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                                    >
                                        <option value="">Select Service</option>
                                        {services.map((service) => (
                                            <option key={service.id} value={service.id}>
                                                {service.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Township *
                                    </label>
                                    <select
                                        required
                                        value={form.delivery_township_id || ''}
                                        onChange={(e) => updateField(
                                            'delivery_township_id',
                                            Number(e.target.value)
                                        )}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                                    >
                                        <option value="">Select Township</option>
                                        {townships.map((township) => (
                                            <option key={township.id} value={township.id}>
                                                {township.township} - {township.region}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Base Fee (MMK) *
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        required
                                        value={form.base_fee}
                                        onChange={(e) => updateField(
                                            'base_fee',
                                            Number(e.target.value)
                                        )}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Additional Weight Fee (MMK)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.additional_weight_fee}
                                        onChange={(e) => updateField(
                                            'additional_weight_fee',
                                            Number(e.target.value)
                                        )}
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-semibold text-slate-700">
                                        Free Delivery Minimum (MMK)
                                    </label>
                                    <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={form.free_delivery_minimum ?? ''}
                                        onChange={(e) => updateField(
                                            'free_delivery_minimum',
                                            e.target.value === ''
                                                ? null
                                                : Number(e.target.value)
                                        )}
                                        placeholder="ဥပမာ - 100000"
                                        className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                                    />
                                    <p className="mt-1 text-xs text-slate-400">
                                        မသတ်မှတ်လိုပါက ဗလာထားနိုင်သည်။
                                    </p>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Min Days *
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            required
                                            value={form.estimated_days_min}
                                            onChange={(e) => updateField(
                                                'estimated_days_min',
                                                Number(e.target.value)
                                            )}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                                            Max Days *
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            required
                                            value={form.estimated_days_max}
                                            onChange={(e) => updateField(
                                                'estimated_days_max',
                                                Number(e.target.value)
                                            )}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-indigo-500"
                                        />
                                    </div>
                                </div>
                            </div>

                            <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4">
                                <input
                                    type="checkbox"
                                    checked={form.is_active}
                                    onChange={(e) => updateField(
                                        'is_active',
                                        e.target.checked
                                    )}
                                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                                />
                                <span className="text-sm font-semibold text-slate-700">
                                    Active Rate
                                </span>
                            </label>

                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editingRate
                                            ? 'Update Rate'
                                            : 'Create Rate'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
