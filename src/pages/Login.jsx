import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, Loader2, Sparkles, MessageCircle, Shield, Zap, Globe } from 'lucide-react';

const FEATURES = [
    { icon: Sparkles, text: 'AI-powered Smart Replies' },
    { icon: Shield, text: 'End-to-end Encryption' },
    { icon: Zap, text: 'Real-time Messaging' },
    { icon: Globe, text: 'AI Translation & Summaries' },
];

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { login } = useContext(AuthContext);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await login(email, password);
        } catch (err) {
            setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex overflow-hidden">
            {/* Left branding panel */}
            <div className="hidden lg:flex w-1/2 relative overflow-hidden flex-col items-center justify-center p-12 bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-700">
                {/* Background decoration */}
                <div className="absolute top-0 left-0 w-full h-full">
                    <div className="absolute top-20 left-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-20 right-10 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-violet-400/10 rounded-full blur-3xl" />
                </div>

                {/* Floating chat bubbles decoration */}
                <div className="absolute top-24 right-20 px-4 py-2 bg-white/15 backdrop-blur-sm rounded-2xl rounded-tr-sm text-white text-sm animate-float">
                    Hey! How are you? 😊
                </div>
                <div className="absolute top-40 right-10 px-4 py-2 bg-white/25 backdrop-blur-sm rounded-2xl rounded-br-sm text-white text-sm animate-float" style={{ animationDelay: '1s' }}>
                    AI: Positive sentiment 🌟
                </div>
                <div className="absolute bottom-40 left-16 px-4 py-2 bg-white/15 backdrop-blur-sm rounded-2xl rounded-tl-sm text-white text-sm animate-float" style={{ animationDelay: '2s' }}>
                    Smart reply: Sounds great! 👍
                </div>

                <div className="relative z-10 text-center max-w-md">
                    {/* Logo */}
                    <div className="mx-auto mb-6 w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-2xl">
                        <Sparkles className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-3">Smart Gram</h1>
                    <p className="text-violet-200 text-lg mb-10 leading-relaxed">
                        The AI-powered messaging app that helps you communicate smarter
                    </p>

                    {/* Feature list */}
                    <div className="space-y-3 text-left">
                        {FEATURES.map(({ icon: Icon, text }) => (
                            <div key={text} className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-xl px-4 py-3">
                                <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center flex-shrink-0">
                                    <Icon className="w-4 h-4 text-white" />
                                </div>
                                <span className="text-white/90 text-sm font-medium">{text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Right form panel */}
            <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-slate-50 to-violet-50/30 dark:from-slate-950 dark:to-violet-950/20 relative overflow-hidden">
                {/* BG blobs */}
                <div className="absolute top-20 right-10 w-48 h-48 bg-violet-300/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-20 left-10 w-64 h-64 bg-indigo-300/10 rounded-full blur-3xl pointer-events-none" />

                <div className="w-full max-w-md animate-fadeInUp">
                    {/* Mobile logo */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-violet-500/25">
                            <Sparkles className="w-7 h-7 text-white" />
                        </div>
                        <p className="text-xs tracking-[0.35em] uppercase text-violet-600 dark:text-violet-400 font-medium">Smart Gram</p>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Welcome back</h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-1.5">Sign in to continue to Smart Gram</p>
                    </div>

                    {error && (
                        <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 text-sm animate-scaleIn">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    placeholder="you@example.com"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 transition-all text-slate-800 dark:text-white placeholder-slate-400 text-[15px] shadow-sm"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <div className="flex items-center justify-between mb-2">
                                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Password</label>
                                <button type="button" className="text-xs text-violet-500 hover:text-violet-600 font-medium transition">Forgot password?</button>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Your password"
                                    required
                                    className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-400/20 transition-all text-slate-800 dark:text-white placeholder-slate-400 text-[15px] shadow-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-violet-500 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-violet-500 via-violet-600 to-indigo-600 hover:from-violet-600 hover:via-violet-700 hover:to-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-semibold transition-all duration-300 shadow-lg shadow-violet-500/25 hover:shadow-violet-500/35 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 text-[15px]"
                        >
                            {loading ? (
                                <><Loader2 className="w-5 h-5 animate-spin" /> Signing in...</>
                            ) : 'Sign In'}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="flex items-center gap-3 my-6">
                        <div className="flex-1 h-px bg-slate-200 dark:bg-white/8" />
                        <span className="text-xs text-slate-400">or</span>
                        <div className="flex-1 h-px bg-slate-200 dark:bg-white/8" />
                    </div>

                    {/* Social (decorative) */}
                    <button className="w-full flex items-center justify-center gap-3 py-3 border border-slate-200 dark:border-white/10 rounded-xl text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-white/5 transition-all">
                        <MessageCircle className="w-5 h-5 text-violet-500" />
                        Continue with Guest
                    </button>

                    <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                        Don't have an account?{' '}
                        <Link to="/register" className="text-violet-600 dark:text-violet-400 hover:underline font-semibold">Create account</Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
