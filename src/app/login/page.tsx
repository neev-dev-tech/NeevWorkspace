'use client';

import { loginAction } from '@/actions/auth';
import { useAuth } from '@/lib/auth-context';
import { SystemRole } from '@/types/domain';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();
    const { setUser, user } = useAuth();

    useEffect(() => {
        if (user) {
            router.push('/dashboard');
        }
    }, [user, router]);

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        setError('');
        const res = await loginAction(formData);
        setLoading(false);

        console.log('Login action response:', res);

        if (res.success && res.user) {
            console.log('Login success, setting user and redirecting...');
            // Set user in context with proper dates and role type
            setUser({
                ...res.user,
                role: res.user.role as SystemRole,
                createdAt: new Date(),
                updatedAt: new Date(),
            });
            router.push('/dashboard');
        } else {
            console.error('Login failed:', res.error);
            setError(res.error || 'Login failed');
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#FF9933] via-white to-[#138808]">
            <div className="bg-white/90 backdrop-blur-sm p-8 rounded-2xl shadow-xl w-full max-w-md border-t-4 border-[#FF9933] border-b-4 border-[#138808]">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#FF9933] to-[#138808]">
                        Namaste GRC
                    </h1>
                    <p className="text-gray-600 text-sm mt-2">Secure. Compliant. Sovereign.</p>
                </div>

                <form action={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email Address</label>
                        <input
                            name="email"
                            type="email"
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#FF9933] focus:border-[#FF9933]"
                            placeholder="you@company.com"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                            name="password"
                            type="password"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#138808] focus:border-[#138808]"
                            placeholder="••••••••"
                        />
                    </div>

                    {error && (
                        <div className="bg-red-50 text-red-600 text-sm p-3 rounded border border-red-200">
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-[#FF9933] to-[#138808] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#FF9933]"
                    >
                        {loading ? 'Verifying...' : 'Sign In'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm">
                    <span className="text-gray-600">Don&apos;t have an account? </span>
                    <a href="/signup" className="font-medium text-[#138808] hover:text-[#FF9933] transition-colors">
                        Sign up now
                    </a>
                </div>

                <div className="mt-8 flex justify-center gap-2">
                    <div className="h-1.5 w-8 rounded-full bg-[#FF9933]"></div>
                    <div className="h-1.5 w-8 rounded-full bg-slate-200 relative flex items-center justify-center">
                        <div className="h-1 w-1 bg-blue-800 rounded-full"></div>
                    </div>
                    <div className="h-1.5 w-8 rounded-full bg-[#138808]"></div>
                </div>
            </div>
        </div>
    );
}
