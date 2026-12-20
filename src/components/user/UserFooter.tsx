import { Link } from 'react-router-dom';

export default function UserFooter() {
    return (
        <footer className="mt-auto bg-slate-950 text-slate-300">
            <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
                <div className="lg:col-span-2">
                    <Link to="/" className="inline-flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-xl font-black text-white">
                            S
                        </div>

                        <span className="text-2xl font-black text-white">
                            SaleMate
                        </span>
                    </Link>

                    <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
                        Discover quality products and enjoy a smarter,
                        easier shopping experience with SaleMate.
                    </p>
                </div>

                <div>
                    <h3 className="mb-5 font-bold text-white">Quick Links</h3>

                    <div className="flex flex-col gap-3 text-sm">
                        <Link to="/" className="hover:text-white">Home</Link>
                        <Link to="/products" className="hover:text-white">Products</Link>
                        <Link to="/orders" className="hover:text-white">My Orders</Link>
                        <Link to="/cart" className="hover:text-white">Shopping Cart</Link>
                    </div>
                </div>

                <div>
                    <h3 className="mb-5 font-bold text-white">Account</h3>

                    <div className="flex flex-col gap-3 text-sm">
                        <Link to="/login" className="hover:text-white">Login</Link>
                        <Link to="/register" className="hover:text-white">Register</Link>
                        <Link to="/forgot-password" className="hover:text-white">Forgot Password</Link>
                    </div>
                </div>
            </div>

            <div className="border-t border-white/10">
                <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
                    <p>© {new Date().getFullYear()} SaleMate. All rights reserved.</p>
                    <p>Made for smarter shopping.</p>
                </div>
            </div>
        </footer>
    );
}