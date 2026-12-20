import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import customerService, {
    type Customer,
} from '../../../services/customerService';

export default function CustomerManagement() {
    const [customers, setCustomers] = useState<Customer[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const loadCustomers = useCallback(async () => {
        try {
            setLoading(true);

            const result = await customerService.getAll({
                search,
                status,
                page,
                per_page: 15,
            });

            setCustomers(result.data);
            setLastPage(result.last_page);
            setTotal(result.total);
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Customer data loading failed.',
                'error'
            );
        } finally {
            setLoading(false);
        }
    }, [search, status, page]);

    useEffect(() => {
        loadCustomers();
    }, [loadCustomers]);

    const archiveCustomer = async (customer: Customer) => {
        const result = await Swal.fire({
            title: 'Archive Customer?',
            text: `${customer.name} ကို Archive လုပ်မှာ သေချာပါသလား?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Yes, Archive',
            cancelButtonText: 'Cancel',
            confirmButtonColor: '#dc2626',
        });

        if (!result.isConfirmed) return;

        try {
            await customerService.delete(customer.id);

            await Swal.fire(
                'Archived!',
                'Customer ကို Archive လုပ်ပြီးပါပြီ။',
                'success'
            );

            loadCustomers();
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Archive failed.',
                'error'
            );
        }
    };

    const formatDate = (date: string) =>
        new Date(date).toLocaleDateString('en-GB');

    return (
        <div className="space-y-6 pb-10">
            {/* Header */}
            <div className="rounded-3xl bg-gradient-to-r from-indigo-700 via-blue-700 to-cyan-600 p-7 text-white shadow-xl">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <div>
                        <p className="text-sm font-semibold text-blue-100">
                            CUSTOMER RELATIONSHIP MANAGEMENT
                        </p>

                        <h1 className="mt-2 text-3xl font-black">
                            Customers
                        </h1>

                        <p className="mt-2 text-sm text-blue-100">
                            Manage customer profiles, addresses and order history.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/20 bg-white/10 px-6 py-4 backdrop-blur">
                        <p className="text-xs text-blue-100">Total Customers</p>
                        <p className="mt-1 text-3xl font-black">
                            {total.toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

            {/* Search & Filter */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="grid gap-3 md:grid-cols-[1fr_220px]">
                    <div className="relative">
                        <span className="absolute left-4 top-3.5 text-slate-400">
                            ⌕
                        </span>

                        <input
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            placeholder="Search name, email or phone..."
                            className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                        />
                    </div>

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            setPage(1);
                        }}
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="blocked">Blocked</option>
                    </select>
                </div>
            </div>

            {/* Customer Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                        <h2 className="font-bold text-slate-800">
                            Customer Directory
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            {total.toLocaleString()} customers found
                        </p>
                    </div>

                    <button
                        onClick={loadCustomers}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                    >
                        ↻ Refresh
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[850px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                            <tr>
                                <th className="px-5 py-4">Customer</th>
                                <th className="px-5 py-4">Phone</th>
                                <th className="px-5 py-4">Address</th>
                                <th className="px-5 py-4">Orders</th>
                                <th className="px-5 py-4">Status</th>
                                <th className="px-5 py-4">Joined</th>
                                <th className="px-5 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-slate-400">
                                        Loading customers...
                                    </td>
                                </tr>
                            ) : customers.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="py-16 text-center text-slate-400">
                                        No customers found.
                                    </td>
                                </tr>
                            ) : (
                                customers.map((customer) => (
                                    <tr
                                        key={customer.id}
                                        className="transition hover:bg-slate-50/80"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 font-bold text-indigo-700">
                                                    {customer.name.charAt(0).toUpperCase()}
                                                </div>

                                                <div>
                                                    <p className="font-bold text-slate-800">
                                                        {customer.name}
                                                    </p>
                                                    <p className="text-xs text-slate-500">
                                                        {customer.email || 'No email'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {customer.phone || '—'}
                                        </td>

                                        <td className="px-5 py-4 text-slate-600">
                                            {customer.default_address
                                                ? `${customer.default_address.township}, ${customer.default_address.region || ''}`
                                                : 'No address'}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className="rounded-lg bg-blue-50 px-3 py-1.5 font-bold text-blue-700">
                                                {customer.orders_count ?? 0}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                                                customer.status === 'active'
                                                    ? 'bg-emerald-50 text-emerald-700'
                                                    : customer.status === 'blocked'
                                                        ? 'bg-red-50 text-red-700'
                                                        : 'bg-slate-100 text-slate-600'
                                            }`}>
                                                {customer.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4 text-slate-500">
                                            {formatDate(customer.created_at)}
                                        </td>

                                        <td className="px-5 py-4">
                                            <div className="flex justify-end gap-2">
                                                <Link
                                                    to={`/admin/customers/${customer.id}`}
                                                    className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                                                >
                                                    View
                                                </Link>

                                                <button
                                                    onClick={() => archiveCustomer(customer)}
                                                    className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-100"
                                                >
                                                    Archive
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
                    <p className="text-xs text-slate-500">
                        Page {page} of {lastPage} · {total} total customers
                    </p>

                    <div className="flex gap-2">
                        <button
                            disabled={page <= 1 || loading}
                            onClick={() => setPage((p) => p - 1)}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            disabled={page >= lastPage || loading}
                            onClick={() => setPage((p) => p + 1)}
                            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}