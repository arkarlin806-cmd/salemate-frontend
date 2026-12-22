
import { useState, useEffect } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

const navigation = [
    {
        title: 'MAIN MENU',
        items: [
            { label: 'Dashboard', path: '/admin', icon: '▦', end: true },
            { label: 'Orders', path: '/admin/orders', icon: '🛒' },
            { label: 'Customers', path: '/admin/customers', icon: '👥' },
            { label: 'Users', path: '/admin/users', icon: '👥' },
        ],
    },
    {
        title: 'CATALOG',
        items: [
            { label: 'Products', path: '/admin/products', icon: '📦' },
            { label: 'Categories', path: '/admin/categories', icon: '▤' },
            { label: 'Inventory', path: '/admin/inventory', icon: '🏬' },
            { label: 'warehouses', path: '/admin/warehouses', icon: '🏬' },
        ],
    },
    {
        title: 'DELIVERY',
        items: [
            { label: 'Delivery Services', path: '/admin/delivery-services', icon: '🚚' },
            { label: 'Townships', path: '/admin/delivery-townships', icon: '📍' },
            { label: 'Delivery Rates', path: '/admin/delivery-rates', icon: '💰' },
        ],
    },
    {
        title: 'AI & SYSTEM',
        items: [
            { label: 'AI Agent', path: '/admin/ai-agent', icon: '🤖' },
            { label: 'Telegram', path: '/admin/telegram-connections', icon: '🤖' },
            { label: 'Conversations', path: '/admin/conversations', icon: '💬' },
            { label: 'Activity Logs', path: '/admin/activity-logs', icon: '📋' },
            { label: 'Settings', path: '/admin/settings', icon: '⚙' },
        ],
    },
];

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        setSidebarOpen(false);
    }, [location.pathname]);

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800">

            {/* Mobile Overlay */}
            {sidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
                    onClick={() => setSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col
                border-r border-slate-200 bg-white transition-transform duration-300
                ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
                lg:translate-x-0`}
            >
                {/* Logo */}
                <div className="flex h-20 items-center gap-3 border-b border-slate-100 px-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-indigo-600 text-xl font-bold text-white shadow-lg shadow-indigo-200">
                        S
                    </div>
                    <div>
                        <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                            SME Commerce
                        </h1>
                        <p className="text-xs font-medium text-slate-400">
                            ADMIN CONTROL PANEL
                        </p>
                    </div>
                </div>

                {/* Navigation */}
                <div className="flex-1 overflow-y-auto px-4 py-6">
                    {navigation.map((group) => (
                        <div key={group.title} className="mb-7">
                            <p className="mb-3 px-3 text-[10px] font-bold tracking-[0.18em] text-slate-400">
                                {group.title}
                            </p>

                            <div className="space-y-1">
                                {group.items.map((item) => (
                                    <NavLink
                                        key={item.path}
                                        to={item.path}
                                        end={item.end}
                                        className={({ isActive }) =>
                                            `group flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition-all ${
                                                isActive
                                                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                                                    : 'text-slate-500 hover:bg-indigo-50 hover:text-indigo-700'
                                            }`
                                        }
                                    >
                                        <span className="flex h-7 w-7 items-center justify-center text-base">
                                            {item.icon}
                                        </span>
                                        <span>{item.label}</span>
                                        {item.end && (
                                            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-current" />
                                        )}
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Sidebar Footer */}
                <div className="border-t border-slate-100 p-4">
                    <div className="rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 p-4 text-white">
                        <div className="mb-2 text-xl">🤖</div>
                        <p className="text-sm font-bold">AI Sales Assistant</p>
                        <p className="mt-1 text-xs leading-relaxed text-indigo-100">
                            Manage your social commerce business with AI.
                        </p>
                    </div>
                </div>
            </aside>

            {/* Main Area */}
            <div className="min-h-screen lg:pl-72">

                {/* Top Navbar */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setSidebarOpen(true)}
                            className="rounded-xl border border-slate-200 p-2 text-xl lg:hidden"
                            aria-label="Open menu"
                        >
                            ☰
                        </button>

                        <div>
                            <h2 className="text-base font-bold text-slate-900 sm:text-lg">
                                Admin Workspace
                            </h2>
                            <p className="hidden text-xs text-slate-400 sm:block">
                                Manage your business operations
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-5">
                        <div className="hidden md:block">
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                    ⌕
                                </span>
                                <input
                                    type="search"
                                    placeholder="Search anything..."
                                    className="w-64 rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:bg-white"
                                />
                            </div>
                        </div>

                        <button
                            type="button"
                            className="relative rounded-xl p-2 text-xl text-slate-500 hover:bg-slate-100"
                            aria-label="Notifications"
                        >
                            ♧
                            <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white" />
                        </button>

                        <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:pl-5">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                                A
                            </div>
                            <div className="hidden sm:block">
                                <p className="text-sm font-bold text-slate-800">Administrator</p>
                                <p className="text-xs text-slate-400">Super Admin</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-4 sm:p-7 lg:p-9">
                    <Outlet />
                </main>

                <footer className="border-t border-slate-200 bg-white px-6 py-5 text-center text-xs text-slate-400">
                    © {new Date().getFullYear()} SME Commerce. All rights reserved.
                </footer>
            </div>
        </div>
    );
}
