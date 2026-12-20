
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import api from '../services/api';
import { getCsrfCookie } from '../services/csrf';

function ForgotPassword() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');

    const [otpSent, setOtpSent] = useState(false);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const sendOtp = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {
            await getCsrfCookie();

            const response = await api.post(
                '/api/auth/forgot-password/send-otp',
                { email }
            );

            setOtpSent(true);
            setMessage(response.data.message);

        } catch (error) {
            if (axios.isAxiosError(error)) {
                setError(
                    error.response?.data?.message ||
                    'Unable to send OTP.'
                );
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setLoading(false);
        }
    };

    const resetPassword = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setLoading(true);
        setMessage('');
        setError('');

        try {
            await getCsrfCookie();

            const response = await api.post(
                '/api/auth/forgot-password/reset',
                {
                    email,
                    otp,
                    password,
                    password_confirmation: passwordConfirmation,
                }
            );

            setMessage(response.data.message);

            setTimeout(() => {
                navigate('/login', { replace: true });
            }, 1500);

        } catch (error) {
            if (axios.isAxiosError(error)) {
                const data = error.response?.data;

                if (data?.errors) {
                    setError(
                        Object.values(data.errors)
                            .flat()
                            .join(' ')
                    );
                } else {
                    setError(
                        data?.message ||
                        'Password reset failed.'
                    );
                }
            } else {
                setError('An unexpected error occurred.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">

            <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">

                <div className="mb-8 text-center">

                    <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-2xl">
                        🔑
                    </div>

                    <h1 className="text-3xl font-bold text-slate-900">
                        Forgot Password?
                    </h1>

                    <p className="mt-2 text-slate-500">
                        {otpSent
                            ? 'Enter your OTP and create a new password.'
                            : 'Enter your registered email to receive a reset code.'}
                    </p>
                </div>

                {message && (
                    <div className="mb-5 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm text-indigo-700">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {!otpSent ? (

                    <form onSubmit={sendOtp} className="space-y-5">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Email Address
                            </label>

                            <input
                                type="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                placeholder="example@gmail.com"
                                autoComplete="email"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {loading ? 'Sending...' : 'Send OTP'}
                        </button>

                    </form>

                ) : (

                    <form onSubmit={resetPassword} className="space-y-5">

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Verification Code
                            </label>

                            <input
                                type="text"
                                inputMode="numeric"
                                maxLength={6}
                                value={otp}
                                onChange={e =>
                                    setOtp(e.target.value.replace(/\D/g, ''))
                                }
                                placeholder="Enter 6-digit OTP"
                                autoComplete="one-time-code"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 tracking-[0.3em] outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                New Password
                            </label>

                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                placeholder="Minimum 12 characters"
                                autoComplete="new-password"
                                minLength={12}
                                required
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Confirm New Password
                            </label>

                            <input
                                type="password"
                                value={passwordConfirmation}
                                onChange={e => setPasswordConfirmation(e.target.value)}
                                placeholder="Confirm your new password"
                                autoComplete="new-password"
                                required
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading || otp.length !== 6}
                            className="w-full rounded-xl bg-indigo-600 py-3.5 font-semibold text-white shadow-lg shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-60"
                        >
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>

                        <button
                            type="button"
                            onClick={() => {
                                setOtpSent(false);
                                setOtp('');
                                setError('');
                                setMessage('');
                            }}
                            className="w-full text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                        >
                            Change Email Address
                        </button>

                    </form>

                )}

                <div className="mt-7 text-center">
                    <Link
                        to="/login"
                        className="text-sm font-semibold text-slate-500 hover:text-indigo-600"
                    >
                        ← Back to Login
                    </Link>
                </div>

            </div>
        </div>
    );
}

export default ForgotPassword;
