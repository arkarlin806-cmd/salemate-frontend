import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `rounded-xl px-4 py-2 text-sm font-semibold transition ${
        isActive
            ? 'bg-indigo-50 text-indigo-700'
            : 'text-slate-600 hover:bg-slate-100 hover:text-indigo-700'
    }`;

export default function UserNavbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 shadow-sm backdrop-blur-xl">
            <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="flex items-center gap-3"
                >
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-xl font-black text-white shadow-lg shadow-indigo-200">
                        S
                    </div>

                    <div>
                        <h1 className="text-xl font-black tracking-tight text-slate-900">
                            SaleMate
                        </h1>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                            Smart Shopping
                        </p>
                    </div>
                </Link>

                <nav className="hidden items-center gap-2 md:flex">
                    <NavLink to="/" end className={navLinkClass}>
                        Home
                    </NavLink>

                    <NavLink to="/products" className={navLinkClass}>
                        Products
                    </NavLink>

                    <NavLink to="/orders" className={navLinkClass}>
                        My Orders
                    </NavLink>

                    <NavLink to="/cart" className={navLinkClass}>
                        Cart
                    </NavLink>
                </nav>

                <div className="hidden items-center gap-3 md:flex">
                    <Link
                        to="/login"
                        className="rounded-xl px-4 py-2.5 text-sm font-bold text-slate-600 transition hover:text-indigo-700"
                    >
                        Login
                    </Link>

                    <Link
                        to="/register"
                        className="rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl"
                    >
                        Get Started
                    </Link>
                </div>

                <button
                    type="button"
                    onClick={() => setMenuOpen(!menuOpen)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-xl text-slate-700 md:hidden"
                    aria-label="Toggle navigation"
                    aria-expanded={menuOpen}
                >
                    {menuOpen ? '✕' : '☰'}
                </button>
            </div>

            {menuOpen && (
                <div className="border-t border-slate-100 bg-white px-4 py-4 shadow-lg md:hidden">
                    <nav className="flex flex-col gap-2">
                        <NavLink to="/" end onClick={closeMenu} className={navLinkClass}>
                            Home
                        </NavLink>

                        <NavLink to="/products" onClick={closeMenu} className={navLinkClass}>
                            Products
                        </NavLink>

                        <NavLink to="/orders" onClick={closeMenu} className={navLinkClass}>
                            My Orders
                        </NavLink>

                        <NavLink to="/cart" onClick={closeMenu} className={navLinkClass}>
                            Cart
                        </NavLink>

                        <div className="my-2 border-t border-slate-100" />

                        <Link
                            to="/login"
                            onClick={closeMenu}
                            className="rounded-xl px-4 py-3 text-sm font-bold text-slate-600 hover:bg-slate-50"
                        >
                            Login
                        </Link>

                        <Link
                            to="/register"
                            onClick={closeMenu}
                            className="rounded-xl bg-indigo-600 px-4 py-3 text-center text-sm font-bold text-white"
                        >
                            Create Account
                        </Link>
                    </nav>
                </div>
            )}
        </header>
    );
}