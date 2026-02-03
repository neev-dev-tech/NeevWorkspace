'use client';

import { useState } from 'react';


const collectors = [
    { id: 'c1', name: 'Intune LAPS Collector', source: 'Microsoft', status: 'Active', lastRun: '5 mins ago', successRate: 99.8, type: 'MDM' },
    { id: 'c2', name: 'AWS CIS Benchmark', source: 'AWS', status: 'Active', lastRun: '1 hour ago', successRate: 100, type: 'Cloud' },
    { id: 'c3', name: 'GitHub Access Auditor', source: 'GitHub', status: 'Active', lastRun: '12 hours ago', successRate: 98.5, type: 'Version Control' },
    { id: 'c4', name: 'Azure AD Multi-Tenant', source: 'Microsoft', status: 'Paused', lastRun: '2 days ago', successRate: 94.2, type: 'Identity' },
];

const apiLogs = [
    { id: 'l1', timestamp: '2026-01-29 17:45:12', collector: 'Intune LAPS', event: 'FETCH_EVIDENCE', status: 'SUCCESS', message: 'Successfully fetched 124 device records' },
    { id: 'l2', timestamp: '2026-01-29 17:40:05', collector: 'AWS CIS', event: 'RUN_TEST', status: 'SUCCESS', message: 'S3 Public Access check completed: 0 findings' },
    { id: 'l3', timestamp: '2026-01-29 17:35:55', collector: 'Intune LAPS', event: 'AUTH_REFRESH', status: 'SUCCESS', message: 'OAuth2 token rotated successfully' },
    { id: 'l4', timestamp: '2026-01-29 17:30:20', collector: 'Azure AD', event: 'FETCH_USERS', status: 'ERROR', message: 'API Rate limit exceeded (429)' },
];

export default function IntegrationsPage() {
    const [activeTab, setActiveTab] = useState<'automation' | 'connected' | 'library'>('automation');
    const [showLogs, setShowLogs] = useState(false);
    const [isTesting, setIsTesting] = useState<string | null>(null);

    const handleTestCollector = (id: string) => {
        setIsTesting(id);
        setTimeout(() => setIsTesting(null), 2000);
    };

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">Automation Control Center</h1>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Orchestrating 124+ Security Collectors & API Signals</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setShowLogs(!showLogs)}
                        className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all ${showLogs ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                            }`}
                    >
                        {showLogs ? 'Hide API Logs' : 'View API Logs'}
                    </button>
                    <button
                        onClick={() => alert("Collector Catalog coming soon!")}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all">
                        + New Collector
                    </button>
                </div>
            </div>

            {/* Sub-Navigation Tabs */}
            <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
                {[
                    { id: 'automation', label: 'Automation Hub' },
                    { id: 'connected', label: 'Static Connectors' },
                    { id: 'library', label: 'Marketplace' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as 'automation' | 'connected' | 'library')}
                        className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id
                            ? 'bg-white text-indigo-600 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-12 gap-6">
                <div className={showLogs ? "col-span-8" : "col-span-12"}>
                    {activeTab === 'automation' && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50 border-b border-slate-100">
                                    <tr>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Collector Provider</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Source</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Health & Status</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Last Run</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-50">
                                    {collectors.map(c => (
                                        <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-white text-[10px] font-black">
                                                        {c.source.substring(0, 3).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{c.name}</p>
                                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{c.type}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{c.source}</span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center gap-2">
                                                    <div className={`w-1.5 h-1.5 rounded-full ${c.status === 'Active' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></div>
                                                    <span className={`text-[10px] font-black uppercase tracking-widest ${c.status === 'Active' ? 'text-emerald-600' : 'text-slate-400'}`}>
                                                        {c.status}
                                                    </span>
                                                    <span className="text-[10px] font-bold text-slate-300 ml-2">{c.successRate}% OK</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{c.lastRun}</span>
                                            </td>
                                            <td className="px-6 py-5">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => handleTestCollector(c.id)}
                                                        disabled={isTesting === c.id}
                                                        className="p-2 hover:bg-white rounded-lg border border-slate-100 text-indigo-600 transition-colors" title="Test Collector"
                                                    >
                                                        {isTesting === c.id ? (
                                                            <div className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                                                        ) : (
                                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /><path strokeLinecap="round" strokeLinejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                        )}
                                                    </button>
                                                    <button className="p-2 hover:bg-white rounded-lg border border-slate-100 text-slate-400 hover:text-slate-600 transition-colors" title="Pause">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                    </button>
                                                    <button className="p-2 hover:bg-white rounded-lg border border-slate-100 text-slate-400 hover:text-indigo-600 transition-colors" title="Settings">
                                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                    {/* Fallback for other tabs if needed ... */}
                    {(activeTab === 'connected' || activeTab === 'library') && (
                        <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center">
                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-slate-400"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" x2="12" y1="22.08" y2="12"></line></svg>
                            </div>
                            <p className="text-lg font-bold text-slate-900 mb-2">Marketplace Coming Soon</p>
                            <p className="text-sm text-slate-500 mb-6 max-w-sm mx-auto">Access 100+ pre-built connectors for your security stack directly from the marketplace.</p>
                            <button onClick={() => setActiveTab('automation')} className="text-xs font-black text-indigo-600 uppercase hover:underline">Return to Hub</button>
                        </div>
                    )}
                </div>

                {/* API Logs Sidebar */}
                {showLogs && (
                    <div className="col-span-4 bg-slate-900 rounded-2xl border border-slate-800 shadow-2xl flex flex-col h-[600px] sticky top-6">
                        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
                            <h3 className="text-sm font-black text-white uppercase tracking-widest">Real-time API Logs</h3>
                            <div className="flex items-center gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest">Live Flow</span>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 font-mono">
                            {apiLogs.map(log => (
                                <div key={log.id} className="text-[10px] p-2 rounded bg-slate-800/50 border border-slate-700/50 group hover:border-indigo-500/50 transition-colors">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className="text-slate-500">{log.timestamp}</span>
                                        <span className={`px-1 rounded ${log.status === 'SUCCESS' ? 'text-emerald-400 bg-emerald-400/10' : 'text-rose-400 bg-rose-400/10'}`}>
                                            {log.status}
                                        </span>
                                    </div>
                                    <p className="text-slate-300">
                                        <span className="text-indigo-400">[{log.collector}]</span> {log.event}: {log.message}
                                    </p>
                                </div>
                            ))}
                        </div>
                        <div className="p-4 border-t border-slate-800 bg-slate-900/80">
                            <button
                                onClick={() => alert("Downloading logs...")}
                                className="w-full py-2 bg-slate-800 text-[8px] font-black text-slate-400 uppercase tracking-widest rounded-lg hover:text-white transition-colors">Download Historical Logs</button>
                        </div>
                    </div>
                )}
            </div>

            {/* Automation Value Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-indigo-600 rounded-2xl p-6 shadow-xl shadow-indigo-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-white">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-indigo-100 uppercase tracking-widest mb-1">Automation Score</p>
                        <p className="text-2xl font-black text-white">92.4%</p>
                    </div>
                </div>
                <div className="bg-slate-900 rounded-2xl p-6 shadow-xl shadow-slate-100 flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-white">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Evidence Collected</p>
                        <p className="text-2xl font-black text-white">12.4k <span className="text-xs font-medium text-slate-500 uppercase tracking-tight">Files</span></p>
                    </div>
                </div>
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-900">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    </div>
                    <div>
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Manual Hours Saved</p>
                        <p className="text-2xl font-black text-slate-900">482 <span className="text-xs font-medium text-slate-400 uppercase tracking-tight">Hrs / mo</span></p>
                    </div>
                </div>
            </div>
        </div>
    );
}
