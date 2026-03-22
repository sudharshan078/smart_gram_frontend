import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, User, Loader2, Sparkles, Shield, Zap, Globe, Star } from 'lucide-react';

const FEATURES = [
    { icon: Star, text: 'AI Smart Replies & Predictions' },
    { icon: Shield, text: 'End-to-end Encryption' },
    { icon: Zap, text: 'Real-time Group Messaging' },
    { icon: Globe, text: 'Multi-language AI Translation' },
];

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    const getPasswordStrength = () => {
        if (!password) return { level: 0, label: '', color: '' };
        let score = 0;
        if (password.length >= 6) score++;
        if (password.length >= 10) score++;
        if (/[A-Z]/.test(password)) score++;
        if (/[0-9]/.test(password)) score++;
        if (/[^A-Za-z0-9]/.test(password)) score++;
        if (score <= 1) return { level: 1, label: 'Weak', color: 'bg-red-500' };
        if (score <= 2) return { level: 2, label: 'Fair', color: 'bg-yellow-500' };
        if (score <= 3) return { level: 3, label: 'Good', color: 'bg-emerald-400' };
        return { level: 4, label: 'Strong', color: 'bg-emerald-600' };
    };

    const strength = getPasswordStrength();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await register(name, email, password);
            navigate('/login');
        } catch (err) {
            setError(err.response?.data?.detail || 'Registration failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex overflow-hidden">
            {/* Left branding panel */}
            <div className="hidden lg:flex w-1/2 relative overflow-hidden flex-col items-center justify-center p-12 bg-gradient-to-br from-indigo-600 via-violet-600 to-purple-700">
                <div className="absolute top-0 left-0 w-full h-full">
                    <div className="absolute top-20 right-10 w-64 h-64 bg-white/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-20 left-10 w-80 h-80 bg-violet-400/20 rounded-full blur-3xl" />
                </div>

                {/* Decorative user avatars */}
                <div className="absolute top-20 left-12 flex -space-x-2">
                    {['A', 'B', 'C', 'D'].map((l, i) => (
                        <div key={l} className="w-10 h-10 rounded-full bg-gradient-to-br from-white/30 to-white/10 border-2 border-white/40 flex items-center justify-center text-white text-xs font-bold" style={{ zIndex: 4 - i }}>
                            {l}
                        </div>
                    ))}
                    <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center text-white text-xs font-medium">+2k</div>
                </div>
                <div className="absolute top-32 left-10 text-white/70 text-xs mt-2">Join 2,000+ users</div>

                <div className="relative z-10 text-center max-w-md">
                    <div className="mx-auto mb-6 w-20 h-20 rounded-3xl bg-white/20 backdrop-blur-sm flex items-center justify-center shadow-2xl">
                        <Sparkles className="w-10 h-10 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold text-white mb-3">Join Smart Gram</h1>
                    <p className="text-violet-200 text-lg mb-10 leading-relaxed">
                        Create your account and start messaging with the power of AI
                    </p>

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
            <div className="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-slate-50 to-indigo-50/30 dark:from-slate-950 dark:to-indigo-950/20 relative overflow-hidden">
                <div className="absolute top-20 left-10 w-48 h-48 bg-indigo-300/15 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-20 right-10 w-64 h-64 bg-violet-300/10 rounded-full blur-3xl pointer-events-none" />

                <div className="w-full max-w-md animate-fadeInUp">
                    {/* Mobile logo */}
                    <div className="lg:hidden text-center mb-8">
                        <div className="mx-auto mb-3 w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/25">
                            <Sparkles className="w-7 h-7 text-white" />
                        </div>
                        <p className="text-xs tracking-[0.35em] uppercase text-indigo-600 dark:text-indigo-400 font-medium">Smart Gram</p>
                    </div>

                    <div className="mb-8">
                        <h2 className="text-3xl font-bold text-slate-800 dark:text-white">Create account</h2>
                        <p className="text-slate-500 dark:text-slate-400 mt-1.5">Start your AI messaging journey today</p>
                    </div>

                    {error && (
                        <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/30 text-red-600 dark:text-red-400 text-sm animate-scaleIn">
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-5">
                        {/* Name */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type="text"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    placeholder="Your full name"
                                    required
                                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 transition-all text-slate-800 dark:text-white placeholder-slate-400 text-[15px] shadow-sm"
                                />
                            </div>
                        </div>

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
                                    className="w-full pl-12 pr-4 py-3.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 transition-all text-slate-800 dark:text-white placeholder-slate-400 text-[15px] shadow-sm"
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Min. 6 characters"
                                    required
                                    minLength={6}
                                    className="w-full pl-12 pr-12 py-3.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 focus:outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-400/20 transition-all text-slate-800 dark:text-white placeholder-slate-400 text-[15px] shadow-sm"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-500 transition-colors"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                            {/* Password strength */}
                            {password && (
                                <div className="mt-2 animate-fadeIn">
                                    <div className="flex gap-1 mb-1">
                                        {[1, 2, 3, 4].map(i => (
                                            <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= strength.level ? strength.color : 'bg-slate-200 dark:bg-slate-700'}`} />
                                        ))}
                                    </div>
                                    <p className={`text-xs font-medium ${strength.level <= 1 ? 'text-red-500' : strength.level <= 2 ? 'text-yellow-500' : 'text-emerald-500'}`}>
                                        {strength.label}
                                    </p>
                                </div>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-indigo-500 via-violet-600 to-purple-600 hover:from-indigo-600 hover:via-violet-700 hover:to-purple-700 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-semibold transition-all duration-300 shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/35 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 text-[15px]"
                        >
                            {loading ? (
                                <><Loader2 className="w-5 h-5 animate-spin" /> Creating account...</>
                            ) : 'Create Account'}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
                        Already have an account?{' '}
                        <Link to="/login" className="text-indigo-600 dark:text-indigo-400 hover:underline font-semibold">Sign in</Link>
                    </p>

                    <p className="mt-4 text-center text-[11px] text-slate-400">
                        By creating an account, you agree to our{' '}
                        <span className="text-indigo-500 cursor-pointer hover:underline">Terms of Service</span> and{' '}
                        <span className="text-indigo-500 cursor-pointer hover:underline">Privacy Policy</span>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
