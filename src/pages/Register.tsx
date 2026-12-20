
import { useState } from 'react';
import axios from 'axios';
import api from '../services/api';
import {
    User,
    Mail,
    Lock,
    Eye,
    EyeOff,
    UserPlus,
    Loader2,
} from 'lucide-react';

interface RegisterForm {
    name: string;
    email: string;
    password: string;
    password_confirmation: string;
}

// interface ApiError {
//     message?: string;
//     errors?: Record<string, string[]>;
// }

function Register() {
    const [form, setForm] = useState<RegisterForm>({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const [errors, setErrors] = useState<Record<string, string>>({});
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));

        setErrors((prev) => ({
            ...prev,
            [name]: '',
        }));
    };

    const handleSubmit = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setErrors({});
        setMessage('');
        setLoading(true);

        try {
            // Step 1: Get CSRF Cookie
            // await api.get('/sanctum/csrf-cookie');
            await axios.get(
                'http://localhost:8000/sanctum/csrf-cookie',
                {
                    withCredentials: true,
                }
            );
            
            const response = await api.post(
                '/auth/register',
                form
            );
            // Step 2: Register User
            // const response = await api.post(
            //     '/api/auth/register',
            //     form
            // );

            setMessage(response.data.message);

            setForm({
                name: '',
                email: '',
                password: '',
                password_confirmation: '',
            });

        } catch (error) {
        console.error('Registration Error:', error);
    
        if (axios.isAxiosError(error)) {
            console.error('Request URL:', error.config?.url);
            console.error('HTTP Status:', error.response?.status);
            console.error('Server Response:', error.response?.data);
    
            const status = error.response?.status;
            const data = error.response?.data;
    
            if (data?.errors) {
                const validationErrors: Record<string, string> = {};
    
                Object.entries(data.errors).forEach(([key, messages]) => {
                    validationErrors[key] = (messages as string[])[0];
                });
    
                setErrors(validationErrors);
                setMessage('Please check the form fields.');
            } else {
                setMessage(
                    data?.message ||
                    `Request failed. HTTP Status: ${status || 'Network Error'}`
                );
            }
        } else {
            setMessage('Unexpected error occurred.');
        }
    } finally {
        setLoading(false);
    }
    
    };

    const inputClass =
        'w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100';

    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-r from-blue-100 via-indigo-100 to-indigo-200 px-4 py-10">

            <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl md:grid-cols-2">

                {/* Left Side */}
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

                {/* Right Side */}
                <div className="p-7 sm:p-12">

                    <div className="mb-8">
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                            <UserPlus size={25} />
                        </div>

                        <h2 className="text-3xl font-black text-slate-900">
                            Create Account
                        </h2>

                        <p className="mt-2 text-sm text-slate-500">
                            Enter your details to create your account.
                        </p>
                    </div>

                    {message && (
                        <div
                            role="status"
                            className="mb-5 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-700"
                        >
                            {message}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">

                        {/* Name */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Full Name
                            </label>

                            <div className="relative">
                                <User className="absolute left-4 top-3.5 text-slate-400" size={18} />

                                <input
                                    type="text"
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Enter your name"
                                    autoComplete="name"
                                    maxLength={100}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            {errors.name && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail className="absolute left-4 top-3.5 text-slate-400" size={18} />

                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    placeholder="example@gmail.com"
                                    autoComplete="email"
                                    maxLength={255}
                                    required
                                    className={inputClass}
                                />
                            </div>

                            {errors.email && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Password */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Password
                            </label>

                            <div className="relative">
                                <Lock className="absolute left-4 top-3.5 text-slate-400" size={18} />

                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    value={form.password}
                                    onChange={handleChange}
                                    placeholder="Minimum 12 characters"
                                    autoComplete="new-password"
                                    required
                                    className={inputClass}
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-3.5 text-slate-400"
                                    aria-label="Toggle password visibility"
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>

                            {errors.password && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Confirm Password
                            </label>

                            <div className="relative">
                                <Lock className="absolute left-4 top-3.5 text-slate-400" size={18} />

                                <input
                                    type="password"
                                    name="password_confirmation"
                                    value={form.password_confirmation}
                                    onChange={handleChange}
                                    placeholder="Confirm your password"
                                    autoComplete="new-password"
                                    required
                                    className={inputClass}
                                />
                            </div>

                            {errors.password_confirmation && (
                                <p className="mt-1 text-xs text-red-500">
                                    {errors.password_confirmation}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3.5 font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={19} className="animate-spin" />
                                    Creating Account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </button>

                    </form>

                    <p className="mt-6 text-center text-xs text-slate-400">
                        By creating an account, you agree to our
                        Terms and Privacy Policy.
                    </p>

                </div>
            </div>
        </div>
    );
}

export default Register;
