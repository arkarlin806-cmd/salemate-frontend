import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';

import customerService, {
    type Customer,
    type CustomerAddress,
} from '../../../services/customerService';

const emptyAddress = (): Omit<CustomerAddress, 'id'> => ({
    label: 'Home',
    recipient_name: '',
    phone: '',
    region: '',
    township: '',
    city: '',
    address_line: '',
    landmark: '',
    postal_code: '',
    country: 'Myanmar',
    is_default: false,
});

export default function CustomerDetails() {
    const { id } = useParams();
    // const navigate = useNavigate();

    const [customer, setCustomer] = useState<Customer | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadCustomer = useCallback(async () => {
        try {
            setLoading(true);
            const data = await customerService.getById(Number(id));
            setCustomer(data);
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Customer loading failed.',
                'error'
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadCustomer();
    }, [loadCustomer]);

    const updateField = (
        field: keyof Customer,
        value: string
    ) => {
        setCustomer((prev) => prev ? { ...prev, [field]: value } : prev);
    };

    const updateAddress = (
        index: number,
        field: keyof CustomerAddress,
        value: string | boolean
    ) => {
        setCustomer((prev) => {
            if (!prev) return prev;

            const addresses = [...(prev.addresses || [])];

            addresses[index] = {
                ...addresses[index],
                [field]: value,
            };

            if (field === 'is_default' && value === true) {
                addresses.forEach((address, i) => {
                    address.is_default = i === index;
                });
            }

            return { ...prev, addresses };
        });
    };

    const addAddress = () => {
        setCustomer((prev) => {
            if (!prev) return prev;

            return {
                ...prev,
                addresses: [
                    ...(prev.addresses || []),
                    { ...emptyAddress(), customer_id: prev.id } as CustomerAddress,
                ],
            };
        });
    };

    const saveCustomer = async () => {
        if (!customer) return;

        const result = await Swal.fire({
            title: 'Save Customer Changes?',
            text: 'Customer profile နဲ့ Address အချက်အလက်တွေကို သိမ်းမှာပါ။',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Save Changes',
            cancelButtonText: 'Cancel',
        });

        if (!result.isConfirmed) return;

        try {
            setSaving(true);

            await customerService.update(customer.id, {
                name: customer.name,
                email: customer.email,
                phone: customer.phone,
                notes: customer.notes,
                status: customer.status,
                addresses: customer.addresses?.map((address) => ({
                    id: address.id,
                    label: address.label,
                    recipient_name: address.recipient_name,
                    phone: address.phone,
                    region: address.region,
                    township: address.township,
                    city: address.city,
                    address_line: address.address_line,
                    landmark: address.landmark,
                    postal_code: address.postal_code,
                    country: address.country,
                    is_default: address.is_default,
                })),
            });

            await Swal.fire('Saved!', 'Customer updated successfully.', 'success');
            await loadCustomer();
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Customer update failed.',
                'error'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-10 text-center text-slate-500">Loading customer...</div>;
    }

    if (!customer) {
        return <div className="p-10 text-center">Customer not found.</div>;
    }

    return (
        <div className="mx-auto max-w-6xl space-y-6 pb-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <Link
                        to="/admin/customers"
                        className="text-sm font-semibold text-indigo-600 hover:underline"
                    >
                        ← Back to Customers
                    </Link>

                    <h1 className="mt-3 text-3xl font-black text-slate-900">
                        Customer Profile
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage customer details and delivery addresses.
                    </p>
                </div>

                <button
                    disabled={saving}
                    onClick={saveCustomer}
                    className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50"
                >
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            {/* Profile */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-2xl font-black text-indigo-700">
                        {customer.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <h2 className="text-xl font-black text-slate-900">
                            {customer.name}
                        </h2>
                        <p className="text-sm text-slate-500">
                            Customer ID: #{customer.id}
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <Field
                        label="Customer Name"
                        value={customer.name}
                        onChange={(v) => updateField('name', v)}
                    />

                    <Field
                        label="Email"
                        type="email"
                        value={customer.email || ''}
                        onChange={(v) => updateField('email', v)}
                    />

                    <Field
                        label="Phone"
                        value={customer.phone || ''}
                        onChange={(v) => updateField('phone', v)}
                    />

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Status
                        </label>

                        <select
                            value={customer.status}
                            onChange={(e) => updateField('status', e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                        >
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                            <option value="blocked">Blocked</option>
                        </select>
                    </div>

                    <div className="md:col-span-2">
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Internal Notes
                        </label>

                        <textarea
                            rows={4}
                            value={customer.notes || ''}
                            onChange={(e) => updateField('notes', e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>
            </section>

            {/* Addresses */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-black text-slate-900">
                            Delivery Addresses
                        </h2>
                        <p className="text-sm text-slate-500">
                            Customer delivery address book.
                        </p>
                    </div>

                    <button
                        onClick={addAddress}
                        className="rounded-xl bg-indigo-50 px-4 py-2.5 text-sm font-bold text-indigo-700 hover:bg-indigo-100"
                    >
                        + Add Address
                    </button>
                </div>

                <div className="space-y-5">
                    {(customer.addresses || []).map((address, index) => (
                        <div
                            key={address.id ?? `new-${index}`}
                            className="rounded-2xl border border-slate-200 p-5"
                        >
                            <div className="mb-4 flex items-center justify-between gap-3">
                                <h3 className="font-bold text-slate-800">
                                    Address #{index + 1}
                                </h3>

                                <label className="flex items-center gap-2 text-sm font-semibold text-indigo-700">
                                    <input
                                        type="checkbox"
                                        checked={address.is_default}
                                        onChange={(e) =>
                                            updateAddress(index, 'is_default', e.target.checked)
                                        }
                                    />
                                    Default Address
                                </label>
                            </div>

                            <div className="grid gap-4 md:grid-cols-2">
                                <AddressField
                                    label="Label"
                                    value={address.label || ''}
                                    onChange={(v) => updateAddress(index, 'label', v)}
                                />

                                <AddressField
                                    label="Recipient Name"
                                    value={address.recipient_name}
                                    onChange={(v) => updateAddress(index, 'recipient_name', v)}
                                />

                                <AddressField
                                    label="Phone"
                                    value={address.phone}
                                    onChange={(v) => updateAddress(index, 'phone', v)}
                                />

                                <AddressField
                                    label="Region / State"
                                    value={address.region || ''}
                                    onChange={(v) => updateAddress(index, 'region', v)}
                                />

                                <AddressField
                                    label="Township"
                                    value={address.township}
                                    onChange={(v) => updateAddress(index, 'township', v)}
                                />

                                <AddressField
                                    label="City"
                                    value={address.city || ''}
                                    onChange={(v) => updateAddress(index, 'city', v)}
                                />

                                <AddressField
                                    label="Postal Code"
                                    value={address.postal_code || ''}
                                    onChange={(v) => updateAddress(index, 'postal_code', v)}
                                />

                                <AddressField
                                    label="Country"
                                    value={address.country}
                                    onChange={(v) => updateAddress(index, 'country', v)}
                                />

                                <div className="md:col-span-2">
                                    <AddressField
                                        label="Address Line"
                                        value={address.address_line}
                                        onChange={(v) => updateAddress(index, 'address_line', v)}
                                    />
                                </div>

                                <div className="md:col-span-2">
                                    <AddressField
                                        label="Landmark"
                                        value={address.landmark || ''}
                                        onChange={(v) => updateAddress(index, 'landmark', v)}
                                    />
                                </div>
                            </div>
                        </div>
                    ))}

                    {(customer.addresses || []).length === 0 && (
                        <p className="rounded-xl bg-slate-50 p-8 text-center text-sm text-slate-500">
                            No delivery addresses available.
                        </p>
                    )}
                </div>
            </section>

            {/* Linked account */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-lg font-black text-slate-900">
                    Linked Website Account
                </h2>

                {customer.user ? (
                    <div className="rounded-xl bg-slate-50 p-4">
                        <p className="font-bold text-slate-800">{customer.user.name}</p>
                        <p className="text-sm text-slate-500">{customer.user.email}</p>
                        <p className="mt-2 text-xs text-slate-500">
                            {customer.user.email_verified_at
                                ? 'Email verified'
                                : 'Email not verified'}
                        </p>

                        <Link
                            to={`/admin/users/${customer.user.id}`}
                            className="mt-3 inline-block text-sm font-bold text-indigo-600 hover:underline"
                        >
                            Manage User Account →
                        </Link>
                    </div>
                ) : (
                    <p className="text-sm text-slate-500">
                        This customer does not have a linked website account.
                    </p>
                )}
            </section>

            {/* Order History */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="mb-5 text-lg font-black text-slate-900">
                    Order History ({customer.orders?.length || 0})
                </h2>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="p-3">Order Number</th>
                                <th className="p-3">Channel</th>
                                <th className="p-3">Amount</th>
                                <th className="p-3">Status</th>
                                <th className="p-3">Payment</th>
                                <th className="p-3">Date</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {(customer.orders || []).map((order) => (
                                <tr key={order.id}>
                                    <td className="p-3 font-bold text-indigo-700">
                                        {order.order_number}
                                    </td>
                                    <td className="p-3">{order.channel}</td>
                                    <td className="p-3 font-semibold">
                                        {Number(order.total_amount).toLocaleString()} {order.currency}
                                    </td>
                                    <td className="p-3">{order.status}</td>
                                    <td className="p-3">{order.payment_status}</td>
                                    <td className="p-3">
                                        {new Date(order.created_at).toLocaleDateString('en-GB')}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
        </div>
    );
}

function Field({
    label,
    value,
    onChange,
    type = 'text',
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
            </label>

            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
            />
        </div>
    );
}

function AddressField({
    label,
    value,
    onChange,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
}) {
    return (
        <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
                {label}
            </label>

            <input
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
            />
        </div>
    );
}