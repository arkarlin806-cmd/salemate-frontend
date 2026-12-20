
import { Link } from 'react-router-dom';

const stats = [
    {
        title: 'Total Revenue',
        value: '—',
        note: 'Connect sales API',
        icon: '💰',
        color: 'bg-emerald-50 text-emerald-600',
    },
    {
        title: 'Total Orders',
        value: '—',
        note: 'Connect orders API',
        icon: '🛒',
        color: 'bg-blue-50 text-blue-600',
    },
    {
        title: 'Total Products',
        value: '—',
        note: 'Connect products API',
        icon: '📦',
        color: 'bg-violet-50 text-violet-600',
    },
    {
        title: 'Total Customers',
        value: '—',
        note: 'Connect customers API',
        icon: '👥',
        color: 'bg-orange-50 text-orange-600',
    },
];

const quickActions = [
    {
        title: 'Add New Product',
        description: 'Create a product and manage its variants.',
        icon: '📦',
        path: '/admin/products/create',
        color: 'bg-indigo-100 text-indigo-700',
    },
    {
        title: 'Manage Orders',
        description: 'Review and process customer orders.',
        icon: '🛒',
        path: '/orders',
        color: 'bg-blue-100 text-blue-700',
    },
    {
        title: 'Inventory Management',
        description: 'Check stock and record stock movements.',
        icon: '🏬',
        path: '/admin/inventory',
        color: 'bg-emerald-100 text-emerald-700',
    },
    {
        title: 'Delivery Rates',
        description: 'Manage delivery fees and townships.',
        icon: '🚚',
        path: '/admin/delivery-rates',
        color: 'bg-orange-100 text-orange-700',
    },
];

export default function AdminDashboard() {
    return (
        <div className="space-y-8">

            {/* Welcome */}
            <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-xl shadow-indigo-100 sm:p-9">
                <div className="relative z-10 max-w-2xl">
                    <span className="rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold">
                        ADMIN DASHBOARD
                    </span>

                    <h1 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                        Welcome to your workspace 👋
                    </h1>

                    <p className="mt-3 text-sm leading-7 text-indigo-100 sm:text-base">
                        Manage your products, orders, inventory, delivery services
                        and AI-powered sales operations from one place.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <Link
                            to="/admin/products/create"
                            className="rounded-xl bg-white px-5 py-3 text-sm font-bold text-indigo-700 transition hover:bg-indigo-50"
                        >
                            + Add Product
                        </Link>

                        <Link
                            to="/orders"
                            className="rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                        >
                            View Orders →
                        </Link>
                    </div>
                </div>

                <div className="pointer-events-none absolute -right-12 -top-20 h-72 w-72 rounded-full border-[35px] border-white/10" />
                <div className="pointer-events-none absolute -bottom-32 right-32 h-64 w-64 rounded-full bg-white/5" />
            </section>

            {/* Stats */}
            <section>
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-extrabold text-slate-900">
                            Business Overview
                        </h2>
                        <p className="mt-1 text-sm text-slate-400">
                            Your business performance at a glance.
                        </p>
                    </div>
                    <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                        API Pending
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat) => (
                        <div
                            key={stat.title}
                            className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold text-slate-500">
                                    {stat.title}
                                </p>
                                <div className={`flex h-11 w-11 items-center justify-center rounded-xl text-xl ${stat.color}`}>
                                    {stat.icon}
                                </div>
                            </div>

                            <h3 className="mt-5 text-3xl font-extrabold tracking-tight text-slate-900">
                                {stat.value}
                            </h3>

                            <p className="mt-2 text-xs text-slate-400">
                                {stat.note}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Quick Actions */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-extrabold text-slate-900">
                        Quick Actions
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                        Frequently used management tools.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {quickActions.map((action) => (
                        <Link
                            key={action.title}
                            to={action.path}
                            className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg"
                        >
                            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl text-xl ${action.color}`}>
                                {action.icon}
                            </div>

                            <h3 className="mt-4 font-bold text-slate-800 transition group-hover:text-indigo-600">
                                {action.title}
                            </h3>

                            <p className="mt-2 text-sm leading-6 text-slate-400">
                                {action.description}
                            </p>

                            <div className="mt-4 text-sm font-bold text-indigo-600">
                                Open page →
                            </div>
                        </Link>
                    ))}
                </div>
            </section>

            {/* Recent Orders */}
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
                    <div>
                        <h2 className="font-extrabold text-slate-900">
                            Recent Orders
                        </h2>
                        <p className="mt-1 text-xs text-slate-400">
                            Latest customer order activity.
                        </p>
                    </div>

                    <Link
                        to="/orders"
                        className="rounded-xl bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-600 hover:bg-indigo-100"
                    >
                        View All →
                    </Link>
                </div>

                <div className="px-5 py-14 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-3xl">
                        🛍️
                    </div>

                    <h3 className="mt-4 font-bold text-slate-800">
                        Order data is not connected yet
                    </h3>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
                        Connect the orders API to display recent orders,
                        customer details and payment statuses here.
                    </p>

                    <Link
                        to="/orders"
                        className="mt-5 inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700"
                    >
                        Go to Orders
                    </Link>
                </div>
            </section>

        </div>
    );
}
