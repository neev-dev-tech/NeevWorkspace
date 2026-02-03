'use client';

import React from 'react';

interface Exception {
    id: string;
    controlId: string;
    assetId?: string;
    reason: string;
    status: string;
    expiryDate: string;
    control: {
        title: string;
        controlCode: string;
    };
    asset?: {
        name: string;
    };
}

export default function ExceptionsPage() {
    const exceptions: Exception[] = [];
    const loading = false;




    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Control Exceptions</h1>
                    <p className="text-slate-500 mt-1">Manage approved deviations from security controls</p>
                </div>
                <button className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                    onClick={() => alert("Exception Request Workflow is coming soon!")}>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                    Request Exception
                </button>
            </div>

            {/* Empty State */}
            {exceptions.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900">No active exceptions</h3>
                    <p className="text-slate-500 mt-2 max-w-sm mx-auto">
                        There are no active or pending control exceptions for your organization.
                    </p>
                    <button
                        onClick={() => window.open('https://docs.neevgrc.com/exceptions', '_blank')}
                        className="mt-6 text-indigo-600 font-semibold hover:text-indigo-700">
                        View documentation on exceptions →
                    </button>
                </div>
            ) : (
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
                    {/* List of exceptions would go here */}
                </div>
            )}
        </div>
    );
}
