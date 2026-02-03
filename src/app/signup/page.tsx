'use client';

import { signupAction } from '@/actions/auth';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function SignupPage() {
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    async function handleSubmit(formData: FormData) {
        setLoading(true);
        setError('');
        const res = await signupAction(formData);
        setLoading(false);

        if (res.success) {
            router.push('/dashboard');
        } else {
            setError(res.error || 'Signup failed');
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#138808] via-white to-[#FF9933]">
            <div className="bg-white/90 backdrop-blur-sm p-8 rounded-2xl shadow-xl w-full max-w-md border-t-4 border-[#138808] border-b-4 border-[#FF9933]">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#138808] to-[#FF9933]">
                        Join GRC Platform
                    </h1>
                    <p className="text-gray-600 text-sm mt-2">Start your compliance journey.</p>
                </div>

                <form action={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Full Name</label>
                        <input
                            name="fullName"
                            type="text"
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#FF9933] focus:border-[#FF9933]"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Organization Name</label>
                        <input
                            name="orgName"
                            type="text"
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#FF9933] focus:border-[#FF9933]"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Email Address</label>
                        <input
                            name="email"
                            type="email"
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#FF9933] focus:border-[#FF9933]"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700">Password</label>
                        <input
                            name="password"
                            type="password"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-[#138808] focus:border-[#138808]"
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
                        className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-[#138808] to-[#FF9933] hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#138808]"
                    >
                        {loading ? 'Creating Account...' : 'Get Started'}
                    </button>
                </form>

                <div className="mt-6 text-center text-sm">
                    <span className="text-gray-600">Already a member? </span>
                    <a href="/login" className="font-medium text-[#FF9933] hover:text-[#138808] transition-colors">
                        Sign In
                    </a>
                </div>

                <div className="mt-8 flex justify-center gap-2">
                    <div className="h-1.5 w-8 rounded-full bg-[#138808]"></div>
                    <div className="h-1.5 w-8 rounded-full bg-slate-200 relative flex items-center justify-center">
                        <div className="h-1 w-1 bg-blue-800 rounded-full"></div>
                    </div>
                    <div className="h-1.5 w-8 rounded-full bg-[#FF9933]"></div>
                </div>
            </div>
        </div>
    );
}
