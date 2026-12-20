
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';
import { getCsrfCookie } from '../services/csrf';

function Login() {
    const navigate = useNavigate();

    const [form, setForm] = useState({
        email: '',
        password: '',
        remember: false,
    });

    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const { name, value, checked, type } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value,
        }));
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setLoading(true);
        setError('');

        try {
            await getCsrfCookie();

            const response = await api.post('/auth/login', form);

            if (response.data.success) {
                const user = response.data.data.user;

                    console.log('Logged in user:', user);
                    console.log('User roles:', user.roles);

                    const isAdmin = user.roles?.some(
                        (role: { name: string }) =>
                            role.name.toLowerCase() === 'administrator'
                    );

                    if (isAdmin) {
                        navigate('/admin', { replace: true });
                    } else {
                        navigate('/products', { replace: true });
                    }
            }

        } catch (error) {
            if (axios.isAxiosError(error)) {
                const data = error.response?.data;

                setError(
                    data?.message ||
                    'Unable to login. Please try again.'
                );

                console.error('Login error:', {
                    status: error.response?.status,
                    data,
                });
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="relative min-h-screen overflow-hidden bg-gradient-to-r from-blue-100 via-indigo-100 to-indigo-200">

            {/* Background Effects */}
            <div className="pointer-events-none absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-indigo-600/20 blur-[120px]" />
            <div className="pointer-events-none absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-violet-600/20 blur-[120px]" />

            <div className="relative mx-auto flex min-h-screen max-w-[1500px] items-center justify-center px-4 py-8 lg:px-10">

                <div className="grid w-full max-w-6xl overflow-hidden rounded-[32px] border border-white/10 bg-white/[0.04] shadow-2xl shadow-black/30 backdrop-blur-xl lg:min-h-[680px] lg:grid-cols-2">

                    {/* Left Side - Brand */}
                    <div className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-12 lg:flex">

                        <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
                        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border border-white/10" />
                        <div className="absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-white/5 blur-3xl" />

                        <div className="relative z-10">

                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-2xl shadow-lg backdrop-blur-md">
                                    ✦
                                </div>

                                <span className="text-xl font-black tracking-tight text-white">
                                    SaleMate
                                </span>
                            </div>

                            <div className="mt-28 max-w-md">

                                <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wider text-indigo-100 backdrop-blur-md">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                    SMART BUSINESS MANAGEMENT
                                </div>

                                <h1 className="text-xl font-black leading-[1.15] tracking-tight text-white xl:text-3xl">
                                    Manage your
                                    <span className="mt-2 block text-indigo-200">
                                        business smarter.
                                    </span>
                                </h1>

                                <p className="mt-7 text-base leading-8 text-indigo-100/80">
                                    Your all-in-one platform to manage
                                    products, customers, orders and
                                    sales with intelligent AI assistance.
                                </p>

                            </div>

                            {/* Feature Cards */}
                            <div className="mt-12 grid grid-cols-2 gap-4">

                                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                                    <div className="mb-3 text-2xl">🤖</div>
                                    <h3 className="font-bold text-white">
                                        AI Assistant
                                    </h3>
                                    <p className="mt-1 text-xs leading-5 text-indigo-100/70">
                                        Smarter customer conversations
                                    </p>
                                </div>

                                <div className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur-md">
                                    <div className="mb-3 text-2xl">📦</div>
                                    <h3 className="font-bold text-white">
                                        Smart Orders
                                    </h3>
                                    <p className="mt-1 text-xs leading-5 text-indigo-100/70">
                                        Manage every order in one place
                                    </p>
                                </div>

                            </div>
                        </div>

                        <div className="relative z-10 flex items-center justify-between text-xs text-indigo-100/60">
                            <span>© 2027 SaleMate. All rights reserved.</span>
                            <span>Built for modern businesses.</span>
                        </div>
                    </div>

                    {/* Right Side - Login */}
                    <div className="flex items-center justify-center px-5 py-12 sm:px-10 lg:px-14">

                        <div className="w-full max-w-md">

                            {/* Mobile Brand */}
                            <div className="mb-12 text-center lg:hidden">
                                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl text-white shadow-xl shadow-indigo-500/30">
                                    ✦
                                </div>

                                <h2 className="text-2xl font-black text-white">
                                    SaleMate
                                </h2>

                                <p className="mt-2 text-sm text-slate-400">
                                    Smart Business Management
                                </p>
                            </div>

                            {/* Heading */}
                            <div className="mb-9">

                                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-900/10 bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-800">
                                    <span>✦</span>
                                    Welcome Back
                                </div>

                                <h2 className="text-xl font-black tracking-tight text-slate-800 sm:text-2xl">
                                    Sign in to your
                                    <span className="block bg-gradient-to-r from-indigo-700 to-violet-700 bg-clip-text text-transparent">
                                        account.
                                    </span>
                                </h2>

                                <p className="mt-4 text-sm leading-6 text-slate-700">
                                    Enter your credentials to access your
                                    dashboard and manage your business.
                                </p>

                            </div>

                            {/* Error */}
                            {error && (
                                <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                                    <span className="text-lg">⚠</span>
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="space-y-6">

                                {/* Email */}
                                <div>
                                    <label className="mb-2.5 block text-sm font-semibold text-slate-800">
                                        Email Address
                                    </label>

                                    <div className="group relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-500 transition group-focus-within:text-indigo-400">
                                            ✉
                                        </span>

                                        <input
                                            type="email"
                                            name="email"
                                            value={form.email}
                                            onChange={handleChange}
                                            placeholder="you@example.com"
                                            autoComplete="email"
                                            required
                                            className="w-full rounded-2xl border border-blue-300 bg-white/[0.05] py-4 pl-12 pr-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-500 focus:bg-indigo-500/[0.05] focus:ring-4 focus:ring-indigo-500/10"
                                        />
                                    </div>
                                </div>

                                {/* Password */}
                                <div>
                                    <div className="mb-2.5 flex items-center justify-between">
                                        <label className="text-sm font-semibold text-slate-800">
                                            Password
                                        </label>

                                        <Link
                                            to="/forgot-password"
                                            className="text-xs font-semibold text-indigo-600 transition hover:text-indigo-700"
                                        >
                                            Forgot password?
                                        </Link>
                                    </div>

                                    <div className="group relative">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg text-slate-500 transition group-focus-within:text-indigo-400">
                                            🔒
                                        </span>

                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            name="password"
                                            value={form.password}
                                            onChange={handleChange}
                                            placeholder="Enter your password"
                                            autoComplete="current-password"
                                            required
                                            className="w-full rounded-2xl border border-blue-300 bg-white/[0.05] py-4 pl-12 pr-20 text-sm text-slate-700 outline-none transition placeholder:text-slate-600 hover:border-white/20 focus:border-indigo-500 focus:bg-indigo-500/[0.05] focus:ring-4 focus:ring-indigo-500/10"
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-bold text-indigo-400 transition hover:text-indigo-300"
                                        >
                                            {showPassword ? 'HIDE' : 'SHOW'}
                                        </button>
                                    </div>
                                </div>

                                {/* Remember */}
                                <div className="flex items-center">
                                    <label className="flex cursor-pointer items-center gap-3 text-sm text-slate-700">
                                        <input
                                            type="checkbox"
                                            name="remember"
                                            checked={form.remember}
                                            onChange={handleChange}
                                            className="h-4 w-4 rounded border-white/20 bg-white/5 accent-indigo-600"
                                        />
                                        Remember me
                                    </label>
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 py-4 text-sm font-bold text-white shadow-xl shadow-indigo-600/20 transition duration-300 hover:-translate-y-0.5 hover:shadow-indigo-600/40 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                                >
                                    <span className="absolute inset-0 translate-x-[-100%] bg-gradient-to-r from-transparent via-white/15 to-transparent transition-transform duration-700 group-hover:translate-x-[100%]" />

                                    {loading ? (
                                        <>
                                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                                            Signing in...
                                        </>
                                    ) : (
                                        <>
                                            Sign In
                                            <span className="text-lg transition-transform group-hover:translate-x-1">
                                                →
                                            </span>
                                        </>
                                    )}
                                </button>

                            </form>

                            {/* Register */}
                            <div className="mt-9 border-t border-white/10 pt-7 text-center">
                                <p className="text-sm text-slate-600">
                                    Don't have an account?{' '}
                                    <Link
                                        to="/register"
                                        className="font-bold text-indigo-700 transition hover:text-indigo-300"
                                    >
                                        Create account
                                    </Link>
                                </p>
                            </div>

                            {/* Footer */}
                            <p className="mt-8 text-center text-xs text-slate-600">
                                Secure access · Privacy protected · SaleMate
                            </p>

                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Login;
