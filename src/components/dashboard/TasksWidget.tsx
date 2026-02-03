'use client';

import React, { useState } from 'react';
import Link from 'next/link';

type TaskData = {
    policies: any[];
    evidence: any[];
    tests: any[];
};

export function TasksWidget({ data }: { data: TaskData }) {
    const [activeTab, setActiveTab] = useState<'Policies' | 'Evidence' | 'Tests'>('Policies');

    const renderList = () => {
        if (activeTab === 'Policies') {
            if (data.policies.length === 0) return <EmptyState message="All policies published" />;
            return data.policies.map(p => (
                <div key={p.id} className="p-3 border border-slate-100 rounded-lg hover:border-indigo-100 hover:shadow-sm transition-all bg-white group">
                    <div className="flex justify-between items-start mb-2">
                        <div>
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 text-amber-700 border border-amber-100 mb-1">
                                Review Due
                            </span>
                            <p className="font-semibold text-slate-900 text-sm group-hover:text-indigo-600 transition-colors">{p.title}</p>
                        </div>
                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-500 border border-white shadow-sm">
                            JD
                        </div>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                        <p className="text-xs text-slate-400">v{p.version} • {p.status}</p>
                        <Link href={`/policies`} className="text-xs font-medium text-indigo-600 hover:text-indigo-800">
                            Review &rarr;
                        </Link>
                    </div>
                </div>
            ));
        }
        if (activeTab === 'Evidence') {
            if (data.evidence.length === 0) return <EmptyState message="No pending evidence tasks" />;
            return data.evidence.map(e => (
                <div key={e.id} className="p-3 border-l-4 border-l-orange-400 border-y border-r border-slate-100 rounded-r-lg bg-white hover:shadow-sm transition-all group">
                    <div className="flex justify-between items-start mb-1">
                        <p className="font-semibold text-slate-900 text-sm group-hover:text-indigo-600">{e.title}</p>
                        <span className="text-[10px] text-orange-600 font-bold bg-orange-50 px-1.5 py-0.5 rounded">OVERDUE</span>
                    </div>
                    <div className="flex justify-between items-center mt-2">
                        <p className="text-xs text-slate-500">
                            Due: <span className="font-medium text-slate-700">{e.dueDate ? new Date(e.dueDate).toLocaleDateString() : 'ASAP'}</span>
                        </p>
                        <Link href={`/evidence`} className="text-xs font-semibold text-slate-600 hover:text-indigo-600 bg-slate-50 hover:bg-slate-100 px-2 py-1 rounded border border-slate-200">
                            Upload
                        </Link>
                    </div>
                </div>
            ));
        }
        if (activeTab === 'Tests') {
            if (data.tests.length === 0) return <EmptyState message="All automated tests passed" />;
            return data.tests.map(t => (
                <div key={t.id} className="p-3 bg-red-50/50 border border-red-100 rounded-lg flex justify-between items-center group">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white border border-red-100 flex items-center justify-center shadow-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                        </div>
                        <div>
                            <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                            <p className="text-xs text-red-600 font-medium pt-0.5">{t.framework} • Failed</p>
                        </div>
                    </div>
                    <button className="h-6 w-6 flex items-center justify-center rounded hover:bg-red-100 text-red-500 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
                    </button>
                </div>
            ));
        }
    };

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-slate-900">Pending Actions</h3>
            </div>

            <div className="flex gap-2 mb-6">
                {(['Policies', 'Evidence', 'Tests'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${activeTab === tab
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                    >
                        {tab} <span className={`ml-1 opacity-80`}>
                            {tab === 'Policies' ? data.policies.length :
                                tab === 'Evidence' ? data.evidence.length :
                                    data.tests.length}
                        </span>
                    </button>
                ))}
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto max-h-[300px] custom-scrollbar">
                {renderList()}
            </div>
        </div>
    );
}

function EmptyState({ message }: { message: string }) {
    return (
        <div className="flex flex-col items-center justify-center h-40 text-slate-400">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mb-2 opacity-50"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
            <p className="text-sm">{message}</p>
        </div>
    );
}
