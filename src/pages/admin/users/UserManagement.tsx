import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Swal from 'sweetalert2';
import userService, {
    type AdminUser,
    type Role,
} from '../../../services/userService';

export default function UserManagement() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [role, setRole] = useState('');
    const [page, setPage] = useState(1);
    const [lastPage, setLastPage] = useState(1);
    const [total, setTotal] = useState(0);

    const loadData = useCallback(async () => {
        try {
            setLoading(true);

            const [userResult, roleResult] = await Promise.all([
                userService.getAll({
                    search,
                    role,
                    page,
                    per_page: 15,
                }),
                userService.getRoles(),
            ]);

            setUsers(userResult.data);
            setLastPage(userResult.last_page);
            setTotal(userResult.total);
            setRoles(roleResult);
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'Users loading failed.',
                'error'
            );
        } finally {
            setLoading(false);
        }
    }, [search, role, page]);

    useEffect(() => {
        loadData();
    }, [loadData]);

    return (
        <div className="space-y-6 pb-10">
            <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-900 p-7 text-white shadow-xl">
                <p className="text-xs font-bold tracking-[0.2em] text-blue-300">
                    ACCESS CONTROL CENTER
                </p>

                <div className="mt-3 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <h1 className="text-3xl font-black">Users & Roles</h1>
                        <p className="mt-2 text-sm text-slate-300">
                            Manage system accounts and access permissions.
                        </p>
                    </div>

                    <div className="rounded-2xl border border-white/10 bg-white/10 px-6 py-4">
                        <p className="text-xs text-slate-300">Total Users</p>
                        <p className="mt-1 text-3xl font-black">
                            {total.toLocaleString()}
                        </p>
                    </div>
                </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {roles.map((item) => (
                    <div
                        key={item.id}
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                    >
                        <p className="font-bold text-slate-800">{item.name}</p>
                        <p className="mt-1 text-xs text-indigo-600">{item.slug}</p>
                        <p className="mt-3 text-sm text-slate-500">
                            {item.description || 'System role'}
                        </p>
                    </div>
                ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="grid gap-3 md:grid-cols-[1fr_250px]">
                    <input
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                        placeholder="Search user name or email..."
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    />

                    <select
                        value={role}
                        onChange={(e) => {
                            setRole(e.target.value);
                            setPage(1);
                        }}
                        className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
                    >
                        <option value="">All Roles</option>
                        {roles.map((item) => (
                            <option key={item.id} value={item.slug}>
                                {item.name}
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-100 px-5 py-4">
                    <h2 className="font-black text-slate-800">System Users</h2>
                    <p className="mt-1 text-xs text-slate-500">
                        {total.toLocaleString()} accounts
                    </p>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-5 py-4">User</th>
                                <th className="px-5 py-4">Roles</th>
                                <th className="px-5 py-4">Created Orders</th>
                                <th className="px-5 py-4">Email Status</th>
                                <th className="px-5 py-4 text-right">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-14 text-center text-slate-400">
                                        Loading users...
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-14 text-center text-slate-400">
                                        No users found.
                                    </td>
                                </tr>
                            ) : users.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50">
                                    <td className="px-5 py-4">
                                        <p className="font-bold text-slate-800">{user.name}</p>
                                        <p className="text-xs text-slate-500">{user.email}</p>
                                    </td>

                                    <td className="px-5 py-4">
                                        <div className="flex flex-wrap gap-1.5">
                                            {user.roles.map((item) => (
                                                <span
                                                    key={item.id}
                                                    className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-700"
                                                >
                                                    {item.name}
                                                </span>
                                            ))}
                                            {user.roles.length === 0 && (
                                                <span className="text-xs text-slate-400">
                                                    No role
                                                </span>
                                            )}
                                        </div>
                                    </td>

                                    <td className="px-5 py-4 font-semibold text-slate-700">
                                        {user.created_orders_count ?? 0}
                                    </td>

                                    <td className="px-5 py-4">
                                        {user.email_verified_at ? (
                                            <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                                                Verified
                                            </span>
                                        ) : (
                                            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
                                                Unverified
                                            </span>
                                        )}
                                    </td>

                                    <td className="px-5 py-4 text-right">
                                        <Link
                                            to={`/admin/users/${user.id}`}
                                            className="rounded-lg bg-indigo-50 px-4 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                                        >
                                            Manage User
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
                    <p className="text-xs text-slate-500">
                        Page {page} of {lastPage}
                    </p>

                    <div className="flex gap-2">
                        <button
                            disabled={page <= 1 || loading}
                            onClick={() => setPage((p) => p - 1)}
                            className="rounded-xl border px-4 py-2 text-sm disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            disabled={page >= lastPage || loading}
                            onClick={() => setPage((p) => p + 1)}
                            className="rounded-xl border px-4 py-2 text-sm disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}