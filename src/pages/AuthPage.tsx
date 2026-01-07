import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Loader2, ArrowRight, Eye, EyeOff } from 'lucide-react';

const API_URL = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api';

export const AuthPage = () => {
    const { login } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        try {
            const endpoint = isLogin ? '/auth/signin' : '/auth/signup';
            const res = await fetch(`${API_URL}${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            // Handle non-JSON responses (like 404 HTML or 500 crash)
            const contentType = res.headers.get("content-type");
            let data;
            if (contentType && contentType.includes("application/json")) {
                data = await res.json();
            } else {
                // Return detailed error for non-JSON responses (e.g. 404 Not Found)
                throw new Error(`Error ${res.status}: ${res.statusText || 'Server error'}`);
            }

            if (!res.ok) {
                throw new Error(data.error || 'Authentication failed');
            }

            login(data.token, data.user);
        } catch (err: any) {
            console.error("Login Error:", err);
            setError(err.message || "Something went wrong. Please check your connection.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-bg-app p-4">
            <div className="max-w-md w-full bg-bg-card p-8 rounded-2xl shadow-xl border border-border-subtle animate-in fade-in zoom-in-95 duration-300">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-brand-primary rounded-xl flex items-center justify-center mx-auto mb-4 text-white shadow-lg shadow-brand-primary/30">
                        <ArrowRight size={24} className="-rotate-45" />
                    </div>
                    <h1 className="text-2xl font-bold text-text-primary mb-2 tracking-tight">
                        Welcome to Habit Tracker
                    </h1>
                    <p className="text-text-secondary text-sm">
                        {isLogin ? 'Sign in to access your dashboard' : 'Start your journey today'}
                    </p>
                </div>

                {error && (
                    <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm rounded-lg border border-red-200 dark:border-red-800 flex items-center gap-2">
                        <div className="w-1 h-1 rounded-full bg-red-500" />
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase text-text-muted tracking-wider">Email Address</label>
                        <div className="relative group">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-brand-primary transition-colors" size={18} />
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 bg-bg-input border border-border-strong rounded-lg focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary outline-none transition-all placeholder-text-muted text-text-primary"
                                placeholder="name@company.com"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-semibold uppercase text-text-muted tracking-wider">Password</label>
                        <div className="relative group">
                            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted group-focus-within:text-brand-primary transition-colors" size={18} />
                            <input
                                type={showPassword ? "text" : "password"}
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-10 py-2.5 bg-bg-input border border-border-strong rounded-lg focus:ring-2 focus:ring-brand-primary/50 focus:border-brand-primary outline-none transition-all placeholder-text-muted text-text-primary"
                                placeholder="••••••••"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-primary transition-colors"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full py-2.5 px-4 bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold rounded-lg shadow-md shadow-brand-primary/25 transition-all flex items-center justify-center gap-2 hover:translate-y-[-1px] active:translate-y-[1px] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <Loader2 size={20} className="animate-spin" />
                        ) : (
                            <>
                                {isLogin ? 'Sign In' : 'Create Account'}
                                <ArrowRight size={18} />
                            </>
                        )}
                    </button>
                </form>

                <div className="mt-8 pt-6 border-t border-border-subtle text-center text-sm text-text-secondary">
                    {isLogin ? "New user? " : "Already registered? "}
                    <button
                        onClick={() => setIsLogin(!isLogin)}
                        className="text-brand-primary hover:text-brand-primary-hover font-semibold hover:underline transition-colors"
                    >
                        {isLogin ? 'Create an account' : 'Sign in instead'}
                    </button>
                </div>
            </div>
        </div>
    );
};
