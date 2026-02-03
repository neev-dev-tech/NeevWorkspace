"use client";

import { AuthProvider } from '@/lib/auth-context';
import { QueryProvider } from '@/lib/query-provider';
import { Sidebar } from '@/components/layout/sidebar';
import { Header } from '@/components/layout/header';
import { ToastProvider } from '@/components/ui/toast';
import { ConfirmDialogProvider } from '@/components/ui/confirm-dialog';

export default function ProtectedLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <QueryProvider>
            <AuthProvider>
                <ToastProvider>
                    <ConfirmDialogProvider>
                        <div className="flex h-screen bg-slate-50">
                            <Sidebar />
                            <div className="flex-1 flex flex-col ml-60">
                                <Header />
                                <main className="flex-1 overflow-y-auto p-6 bg-slate-50">
                                    {children}
                                </main>
                            </div>
                        </div>
                    </ConfirmDialogProvider>
                </ToastProvider>
            </AuthProvider>
        </QueryProvider>
    );
}
