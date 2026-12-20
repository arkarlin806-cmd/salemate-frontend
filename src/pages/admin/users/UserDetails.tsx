import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import userService, {
    type AdminUser,
    type Role,
} from '../../../services/userService';

export default function UserDetails() {
    const { id } = useParams();

    const [user, setUser] = useState<AdminUser | null>(null);
    const [roles, setRoles] = useState<Role[]>([]);
    const [selectedRoles, setSelectedRoles] = useState<number[]>([]);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const loadUser = useCallback(async () => {
        try {
            setLoading(true);

            const [userData, roleData] = await Promise.all([
                userService.getById(Number(id)),
                userService.getRoles(),
            ]);

            setUser(userData);
            setRoles(roleData);
            setName(userData.name);
            setEmail(userData.email);
            setSelectedRoles(userData.roles.map((item) => item.id));
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'User loading failed.',
                'error'
            );
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        loadUser();
    }, [loadUser]);

    const toggleRole = (roleId: number) => {
        setSelectedRoles((previous) =>
            previous.includes(roleId)
                ? previous.filter((id) => id !== roleId)
                : [...previous, roleId]
        );
    };

    const saveChanges = async () => {
        if (!user) return;

        const result = await Swal.fire({
            title: 'Save User Changes?',
            text: 'Profile နှင့် Role ပြောင်းလဲမှုများကို သိမ်းဆည်းမှာပါ။',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Save Changes',
            cancelButtonText: 'Cancel',
        });

        if (!result.isConfirmed) return;

        try {
            setSaving(true);

            await userService.update(user.id, { name, email });
            await userService.syncRoles(user.id, selectedRoles);

            await Swal.fire(
                'Updated!',
                'User profile and roles updated successfully.',
                'success'
            );

            await loadUser();
        } catch (error: any) {
            Swal.fire(
                'Error',
                error.response?.data?.message || 'User update failed.',
                'error'
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-10 text-center">Loading user...</div>;
    }

    if (!user) {
        return <div className="p-10 text-center">User not found.</div>;
    }

    return (
        <div className="mx-auto max-w-5xl space-y-6 pb-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <Link
                        to="/admin/users"
                        className="text-sm font-bold text-indigo-600 hover:underline"
                    >
                        ← Back to Users
                    </Link>

                    <h1 className="mt-3 text-3xl font-black text-slate-900">
                        User Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Edit user profile and system permissions.
                    </p>
                </div>

                <button
                    onClick={saveChanges}
                    disabled={saving}
                    className="rounded-xl bg-indigo-600 px-6 py-3 font-bold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-50"
                >
                    {saving ? 'Saving...' : 'Save Changes'}
                </button>
            </div>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-2xl font-black text-indigo-700">
                        {user.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <h2 className="text-xl font-black text-slate-900">
                            {user.name}
                        </h2>
                        <p className="text-sm text-slate-500">
                            User ID: #{user.id}
                        </p>
                    </div>
                </div>

                <div className="grid gap-5 md:grid-cols-2">
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Full Name
                        </label>

                        <input
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-indigo-500"
                        />
                    </div>
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-bold uppercase text-slate-500">
                        Email Verification
                    </p>

                    <p className="mt-1 text-sm font-semibold text-slate-800">
                        {user.email_verified_at
                            ? 'Verified'
                            : 'Not verified'}
                    </p>
                </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-5">
                    <h2 className="text-xl font-black text-slate-900">
                        Role & Permissions
                    </h2>

                    <p className="mt-1 text-sm text-slate-500">
                        User တစ်ယောက်ကို Role အများကြီး Assign လုပ်နိုင်ပါတယ်။
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    {roles.map((item) => {
                        const checked = selectedRoles.includes(item.id);

                        return (
                            <label
                                key={item.id}
                                className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${
                                    checked
                                        ? 'border-indigo-300 bg-indigo-50'
                                        : 'border-slate-200 hover:border-slate-300'
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleRole(item.id)}
                                    className="mt-1 h-4 w-4 accent-indigo-600"
                                />

                                <div>
                                    <p className="font-bold text-slate-800">
                                        {item.name}
                                    </p>

                                    <p className="mt-1 text-xs text-indigo-600">
                                        {item.slug}
                                    </p>

                                    <p className="mt-2 text-sm text-slate-500">
                                        {item.description || 'System role'}
                                    </p>
                                </div>
                            </label>
                        );
                    })}
                </div>

                <div className="mt-5 rounded-xl bg-slate-50 p-4">
                    <p className="text-sm font-bold text-slate-700">
                        Selected Roles: {selectedRoles.length}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-2">
                        {roles
                            .filter((item) => selectedRoles.includes(item.id))
                            .map((item) => (
                                <span
                                    key={item.id}
                                    className="rounded-full bg-indigo-100 px-3 py-1.5 text-xs font-bold text-indigo-700"
                                >
                                    {item.name}
                                </span>
                            ))}
                    </div>
                </div>
            </section>
        </div>
    );
}