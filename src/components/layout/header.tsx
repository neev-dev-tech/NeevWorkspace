"use client";
import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth-context';

export function Header() {
    const { user } = useAuth();

    if (!user) return null;

    return (
        <header className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-6 sticky top-0 z-10">
            <h2 className="text-lg font-semibold text-gray-800">
                Workspace
            </h2>

            <div className="flex items-center gap-4">
                {/* Display current role badge */}
                <span className="text-xs px-2 py-1 bg-gradient-to-r from-[#FF9933]/10 to-[#138808]/10 text-gray-700 rounded-full border border-gray-200">
                    {user.role.replace(/_/g, ' ')}
                </span>

                <Link href="/docs" className="text-sm text-gray-500 hover:text-gray-900">
                    Docs
                </Link>
                <Link href="/support" className="text-sm text-gray-500 hover:text-gray-900">
                    Support
                </Link>
            </div>
        </header>
    );
}
