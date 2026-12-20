
import { useState } from 'react';
import { Link } from 'react-router-dom';

const features = [
    {
        icon: '💬',
        title: 'AI Customer Reply',
        description: 'Customer မေးခွန်းတွေကို မြန်မာဘာသာနဲ့ အလိုအလျောက် ဖြေကြားပေးနိုင်ပါတယ်။',
        color: 'bg-violet-100 text-violet-700',
    },
    {
        icon: '🛍️',
        title: 'Smart Order Management',
        description: 'Chat ထဲက Customer အချက်အလက်တွေကို ဖတ်ပြီး Order Slip အဖြစ် ပြောင်းပေးပါတယ်။',
        color: 'bg-blue-100 text-blue-700',
    },
    {
        icon: '📦',
        title: 'Inventory Tracking',
        description: 'ပစ္စည်းလက်ကျန်၊ Stock နဲ့ ပစ္စည်းပြတ်လပ်နိုင်ခြေတွေကို စောင့်ကြည့်နိုင်ပါတယ်။',
        color: 'bg-emerald-100 text-emerald-700',
    },
    {
        icon: '🚚',
        title: 'Delivery Management',
        description: 'မြို့နယ်အလိုက် Delivery Fee တွက်ချက်ပြီး ပို့ဆောင်မှုကို စီမံနိုင်ပါတယ်။',
        color: 'bg-orange-100 text-orange-700',
    },
    {
        icon: '🧠',
        title: 'Myanmar AI Understanding',
        description: 'မြန်မာစာ၊ English၊ Unicode/Zawgyi ရောနှောရေးသားထားတဲ့ Chat တွေကို နားလည်နိုင်ရန် ရည်ရွယ်ထားပါတယ်။',
        color: 'bg-pink-100 text-pink-700',
    },
    {
        icon: '📊',
        title: 'Sales Analytics',
        description: 'အရောင်းစာရင်း၊ Order အခြေအနေ၊ ဝင်ငွေနဲ့ လုပ်ငန်းဆောင်ရွက်မှုတွေကို ကြည့်နိုင်ပါတယ်။',
        color: 'bg-cyan-100 text-cyan-700',
    },
];

const channels = [
    { icon: '🌐', name: 'Website', detail: 'Website မှာ တိုက်ရိုက်ရောင်းချပါ' },
    { icon: '✈️', name: 'Telegram', detail: 'Telegram Chat နဲ့ ချိတ်ဆက်ပါ' },
    { icon: '💜', name: 'Viber', detail: 'Viber Customer တွေကို စီမံပါ' },
];

const steps = [
    {
        number: '01',
        title: 'Account ဖွင့်ပါ',
        description: 'လုပ်ငန်းအတွက် Account တစ်ခုဖွင့်ပြီး ကိုယ့်ဆိုင်အချက်အလက်တွေကို စတင်ဖြည့်သွင်းပါ။',
    },
    {
        number: '02',
        title: 'Products ထည့်ပါ',
        description: 'ပစ္စည်းအမည်၊ ဈေးနှုန်း၊ ပုံနဲ့ Stock အရေအတွက်တွေကို ထည့်သွင်းပါ။',
    },
    {
        number: '03',
        title: 'AI နဲ့ အရောင်းစတင်ပါ',
        description: 'Customer Chat တွေကို စီမံပြီး Order တွေကို တစ်နေရာတည်းမှာ စုစည်းလိုက်ပါ။',
    },
];

function ArrowIcon() {
    return (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
            <path
                d="M5 12h14m-6-6 6 6-6 6"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    );
}

export default function Home() {
    const [menuOpen, setMenuOpen] = useState(false);

    const closeMenu = () => setMenuOpen(false);

    return (
        <div className="min-h-screen overflow-hidden bg-white text-slate-900">
            {/* Navbar */}
            <header className="w-full top-0 z-50 border-b fixed border-slate-100 bg-white/90 backdrop-blur-xl">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
                    <Link to="/" onClick={closeMenu} className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-700 text-xl font-black text-white shadow-lg shadow-violet-200">
                            S
                        </div>
                        <div>
                            <div className="text-lg font-black tracking-tight">
                                Sale<span className="text-violet-600">Mate</span>
                            </div>
                            <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
                                AI Commerce Assistant
                            </div>
                        </div>
                    </Link>

                    <nav className="hidden items-center gap-8 md:flex">
                        <a href="#features" className="text-sm font-semibold text-slate-600 transition hover:text-violet-600">Features</a>
                        <a href="#channels" className="text-sm font-semibold text-slate-600 transition hover:text-violet-600">Channels</a>
                        <a href="#how-it-works" className="text-sm font-semibold text-slate-600 transition hover:text-violet-600">How it works</a>
                        <Link to="/products" className="text-sm font-semibold text-slate-600 transition hover:text-violet-600">Products</Link>
                    </nav>

                    <div className="hidden items-center gap-3 md:flex">
                        <Link to="/login" className="rounded-xl px-5 py-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100">
                            Login
                        </Link>
                        <Link to="/register" className="rounded-xl bg-violet-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-violet-200 transition hover:-translate-y-0.5 hover:bg-violet-700">
                            Get Started <span className="ml-1">→</span>
                        </Link>
                    </div>

                    <button
                        type="button"
                        onClick={() => setMenuOpen(!menuOpen)}
                        className="rounded-xl border border-slate-200 p-2.5 text-slate-700 md:hidden"
                        aria-label="Toggle navigation"
                    >
                        {menuOpen ? (
                            <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                                <path d="m6 6 12 12M18 6 6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                        ) : (
                            <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                                <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                            </svg>
                        )}
                    </button>
                </div>

                {menuOpen && (
                    <nav className="border-t border-slate-100 bg-white px-5 py-5 shadow-xl md:hidden">
                        <div className="flex flex-col gap-4">
                            <a href="#features" onClick={closeMenu} className="font-semibold text-slate-700">Features</a>
                            <a href="#channels" onClick={closeMenu} className="font-semibold text-slate-700">Channels</a>
                            <a href="#how-it-works" onClick={closeMenu} className="font-semibold text-slate-700">How it works</a>
                            <Link to="/products" onClick={closeMenu} className="font-semibold text-slate-700">Products</Link>
                            <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                                <Link to="/login" onClick={closeMenu} className="rounded-xl border border-slate-200 py-3 text-center font-bold">Login</Link>
                                <Link to="/register" onClick={closeMenu} className="rounded-xl bg-violet-600 py-3 text-center font-bold text-white">Register</Link>
                            </div>
                        </div>
                    </nav>
                )}
            </header>

            <main>
                {/* Hero */}
                <section className="relative isolate bg-gradient-to-br from-[#f8f7ff] via-white to-[#eef2ff]">
                    <div className="pointer-events-none absolute -right-40 -top-40 -z-10 h-[500px] w-[500px] rounded-full bg-violet-200/40 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-40 -left-40 -z-10 h-[400px] w-[400px] rounded-full bg-blue-200/40 blur-3xl" />

                    <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
                        <div>
                            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white/80 px-4 py-2 text-xs font-bold text-violet-700 shadow-sm">
                                <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
                                AI-Powered Social Commerce Platform
                            </div>

                            <h1 className="max-w-2xl text-4xl font-black leading-[1.18] tracking-tight text-slate-950 sm:text-xl lg:text-4xl">
                                သင့်အရောင်းလုပ်ငန်းကို
                                <span className="block bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent">
                                    AI နဲ့ ပိုမိုလွယ်ကူစေပါ။
                                </span>
                            </h1>

                            <p className="mt-7 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                                Customer Chat ဖြေခြင်း၊ Order ကောက်ခြင်း၊ Stock စစ်ဆေးခြင်းနဲ့
                                Delivery စီမံခြင်းတွေကို တစ်နေရာတည်းမှာ စုစည်းလိုက်ပါ။
                                သင့်လုပ်ငန်းအတွက် ပိုမိုထိရောက်တဲ့ AI အရောင်းအကူ။
                            </p>

                            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                                <Link to="/register" className="inline-flex items-center justify-center gap-3 rounded-2xl bg-violet-600 px-7 py-4 font-bold text-white shadow-xl shadow-violet-200 transition hover:-translate-y-1 hover:bg-violet-700">
                                    အခုပဲ စတင်အသုံးပြုမယ် <ArrowIcon />
                                </Link>
                                <a href="#features" className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-7 py-4 font-bold text-slate-700 transition hover:border-violet-300 hover:text-violet-700">
                                    အသေးစိတ်လေ့လာမယ်
                                </a>
                            </div>

                            <div className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm font-medium text-slate-500">
                                <span className="flex items-center gap-2"><span className="text-emerald-500">✓</span> မြန်မာဘာသာအတွက် ရည်ရွယ်ထား</span>
                                <span className="flex items-center gap-2"><span className="text-emerald-500">✓</span> Order စီမံခန့်ခွဲမှု</span>
                            </div>
                        </div>

                        {/* Dashboard Preview */}
                        <div className="relative mx-auto w-full max-w-xl">
                            <div className="absolute -inset-5 rounded-[2.5rem] bg-gradient-to-br from-violet-300/40 to-blue-300/40 blur-2xl" />
                            <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white p-4 shadow-2xl shadow-indigo-200/60 sm:p-6">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-5">
                                    <div>
                                        <p className="text-xs font-semibold text-slate-400">SALES OVERVIEW</p>
                                        <h3 className="mt-1 text-xl font-black">လုပ်ငန်း Dashboard</h3>
                                    </div>
                                    <div className="rounded-xl bg-violet-50 px-3 py-2 text-xs font-bold text-violet-700">Live Preview</div>
                                </div>

                                <div className="mt-5 grid grid-cols-2 gap-3">
                                    <div className="rounded-2xl bg-violet-50 p-4">
                                        <p className="text-xs font-semibold text-violet-600">Total Orders</p>
                                        <p className="mt-2 text-2xl font-black text-slate-900">128</p>
                                        <p className="mt-1 text-xs text-emerald-600">Order Overview</p>
                                    </div>
                                    <div className="rounded-2xl bg-blue-50 p-4">
                                        <p className="text-xs font-semibold text-blue-600">Pending Orders</p>
                                        <p className="mt-2 text-2xl font-black text-slate-900">12</p>
                                        <p className="mt-1 text-xs text-slate-500">Need confirmation</p>
                                    </div>
                                </div>

                                <div className="mt-5 rounded-2xl border border-slate-100 p-4">
                                    <div className="mb-4 flex items-center justify-between">
                                        <p className="font-bold text-slate-800">Recent Customer Chats</p>
                                        <span className="text-xs font-semibold text-violet-600">View all</span>
                                    </div>
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-100">👩</div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold">မသီတာ</p>
                                                <p className="truncate text-xs text-slate-500">ဒီအင်္ကျီလေး Size M ရှိလားရှင့်?</p>
                                            </div>
                                            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">Replied</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100">👨</div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold">ကိုအောင်</p>
                                                <p className="truncate text-xs text-slate-500">ရန်ကုန်ကို ပို့ခ ဘယ်လောက်လဲ?</p>
                                            </div>
                                            <span className="rounded-full bg-amber-50 px-2 py-1 text-[10px] font-bold text-amber-700">Pending</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-100">👩</div>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-bold">မေသူ</p>
                                                <p className="truncate text-xs text-slate-500">တစ်ထည် ယူမယ်နော်။ Order တင်ပေးပါ။</p>
                                            </div>
                                            <span className="rounded-full bg-emerald-50 px-2 py-1 text-[10px] font-bold text-emerald-700">Order Draft</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center gap-3 rounded-2xl bg-slate-950 p-4 text-white">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500 text-lg">✦</div>
                                    <div>
                                        <p className="text-sm font-bold">AI Assistant</p>
                                        <p className="text-xs text-slate-300">Customer messages ကို စီမံကူညီပေးနေပါတယ်။</p>
                                    </div>
                                    <span className="ml-auto h-2.5 w-2.5 rounded-full bg-emerald-400" />
                                </div>
                            </div>
                            <div className="absolute -left-5 top-1/3 hidden rounded-2xl border border-slate-100 bg-white p-4 shadow-xl sm:block">
                                <div className="text-xl">⚡</div>
                                <p className="mt-1 text-xs font-black text-slate-800">Smart Automation</p>
                                <p className="text-[10px] text-slate-400">Less manual work</p>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features */}
                <section id="features" className="scroll-mt-6 py-6">
                    <div className="mx-auto max-w-7xl px-5 lg:px-8">
                        <div className="mx-auto max-w-2xl text-center">
                            <span className="text-xs font-black uppercase tracking-[0.25em] text-violet-600">Everything in one place</span>
                            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-2xl">သင့်လုပ်ငန်းအတွက် လိုအပ်သမျှ</h2>
                            <p className="mt-2 leading-7 text-slate-500">အရောင်းလုပ်ငန်းရဲ့ နေ့စဉ်လုပ်ဆောင်မှုတွေကို ပိုမိုစနစ်တကျနဲ့ လွယ်ကူစွာ စီမံနိုင်ဖို့။</p>
                        </div>

                        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {features.map((feature) => (
                                <div key={feature.title} className="group rounded-3xl border border-slate-100 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:border-violet-200 hover:shadow-xl hover:shadow-violet-100/60">
                                    <div className={`flex h-14 w-14 items-center justify-center rounded-2xl text-2xl ${feature.color}`}>
                                        {feature.icon}
                                    </div>
                                    <h3 className="mt-6 text-lg font-black">{feature.title}</h3>
                                    <p className="mt-3 text-sm leading-7 text-slate-500">{feature.description}</p>
                                    <div className="mt-5 flex items-center gap-2 text-sm font-bold text-violet-600 opacity-0 transition group-hover:opacity-100">
                                        Learn more <ArrowIcon />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Channels */}
                <section id="channels" className="scroll-mt-24 bg-slate-950 py-16 text-white">
                    <div className="mx-auto max-w-7xl px-5 lg:px-8">
                        <div className="grid items-center gap-12 lg:grid-cols-2">
                            <div>
                                <span className="text-xs font-black uppercase tracking-[0.25em] text-violet-300">Connected commerce</span>
                                <h2 className="mt-4 text-xl font-black leading-tight sm:text-3xl">
                                    သင့် Customer တွေရှိတဲ့နေရာမှာ
                                    <span className="block text-violet-300">အရောင်းလုပ်ငန်းကို စီမံပါ။</span>
                                </h2>
                                <p className="mt-5 max-w-lg leading-6 text-slate-400">
                                    Website၊ Telegram နဲ့ Viber ကနေ ရောက်လာတဲ့ Customer တွေရဲ့
                                    အရောင်းလုပ်ငန်းစဉ်တွေကို တစ်နေရာတည်းမှာ စုစည်းစီမံနိုင်ဖို့
                                    ရည်ရွယ်တည်ဆောက်ထားပါတယ်။
                                </p>
                            </div>
                            <div className="grid gap-4 sm:grid-cols-3">
                                {channels.map((channel) => (
                                    <div key={channel.name} className="rounded-3xl border border-white/10 bg-white/[0.06] p-6 text-center transition hover:-translate-y-1 hover:bg-white/10">
                                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 text-3xl">
                                            {channel.icon}
                                        </div>
                                        <h3 className="mt-5 font-black">{channel.name}</h3>
                                        <p className="mt-2 text-xs leading-6 text-slate-400">{channel.detail}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* How it works */}
                <section id="how-it-works" className="scroll-mt-24 bg-blue-50 py-10">
                    <div className="mx-auto max-w-7xl px-5 lg:px-8">
                        <div className="text-center">
                            <span className="text-xs font-black uppercase tracking-[0.25em] text-violet-600">Simple process</span>
                            <h2 className="mt-2 text-xl font-black sm:text-2xl">စတင်အသုံးပြုဖို့ လွယ်ကူပါတယ်</h2>
                        </div>

                        <div className="mt-10 grid gap-6 md:grid-cols-3">
                            {steps.map((step) => (
                                <div key={step.number} className="relative rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
                                    <span className="text-3xl font-black text-violet-300">{step.number}</span>
                                    <h3 className="mt-5 text-xl font-black">{step.title}</h3>
                                    <p className="mt-3 text-sm leading-7 text-slate-500">{step.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA */}
                <section className="px-5 py-10 lg:px-8">
                    <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-gradient-to-r from-blue-700 via-indigo-600 to-indigo-700 px-7 py-10 text-center text-white shadow-2xl shadow-violet-200 sm:px-12">
                        <span className="text-sm font-bold text-violet-200">READY TO GROW YOUR BUSINESS?</span>
                        <h2 className="mx-auto mt-4 max-w-xl text-xl font-black leading-tight sm:text-2xl">
                            သင့်အရောင်းလုပ်ငန်းကို နောက်တစ်ဆင့် မြှင့်တင်လိုက်ပါ။
                        </h2>
                        <p className="mx-auto mt-2 max-w-xl leading-7 text-violet-100">
                            AI နဲ့ အရောင်းလုပ်ငန်းစဉ်တွေကို စနစ်တကျ စီမံဖို့ အခုပဲ စတင်လိုက်ပါ။
                        </p>
                        <Link to="/register" className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-white px-8 py-4 font-black text-violet-700 shadow-lg transition hover:-translate-y-1 hover:bg-violet-50">
                            Create Free Account <ArrowIcon />
                        </Link>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="border-t border-slate-800 bg-slate-950 text-white">
                <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 py-12 md:flex-row md:items-center md:justify-between lg:px-8">
                    <div>
                        <Link to="/" className="text-xl font-black">Sale<span className="text-violet-600">Mate</span></Link>
                        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
                            Myanmar SMEs အတွက် AI-powered social commerce management platform.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-6 text-sm font-semibold text-slate-400">
                        <Link to="/products" className="hover:text-violet-400">Products</Link>
                        <Link to="/login" className="hover:text-violet-400">Login</Link>
                        <Link to="/register" className="hover:text-violet-400">Register</Link>
                    </div>
                    <p className="text-xs text-slate-400">© {new Date().getFullYear()} SaleMate. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
