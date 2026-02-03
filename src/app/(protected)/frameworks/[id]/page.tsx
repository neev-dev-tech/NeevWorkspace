'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getFrameworkDetails } from '@/actions/frameworks';
import { getStatusColor, formatStatusLabel } from '@/lib/utils';
import Link from 'next/link';

interface ComplianceCheck {
    id: string;
    status: string;
    lastRunAt: string | Date;
}

interface MappingControl {
    id: string;
    title: string;
    description: string;
    status: string;
    automationLevel: string;
    controlCode: string;
    complianceChecks: ComplianceCheck[];
    _count: {
        evidence: number;
    };
}

interface FrameworkMapping {
    id: string;
    controlId: string;
    controlCode: string | null;
    control: MappingControl;
}

interface FrameworkControl {
    id: string;
    mappings: FrameworkMapping[];
}

interface FrameworkDetail {
    id: string;
    name: string;
    description: string;
    frameworkControls: FrameworkControl[];
}

export default function FrameworkDetailPage() {
    const { id } = useParams() as { id: string };
    const router = useRouter();
    const { user } = useAuth();
    const [framework, setFramework] = useState<FrameworkDetail | null>(null);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'failed' | 'manual' | 'exception'>('all');

    useEffect(() => {
        async function fetchData() {
            if (user?.organizationId && id) {
                const data = await getFrameworkDetails(id, user.organizationId);
                setFramework(data as unknown as FrameworkDetail);
            }
            setLoading(false);
        }
        fetchData();
    }, [id, user]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );

    if (!framework) return (
        <div className="p-8 text-center bg-white rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-xl font-bold text-slate-900">Framework Not Found</h2>
            <p className="text-slate-500 mt-2">The framework you are looking for does not exist or you don&apos;t have access.</p>
            <button onClick={() => router.push('/frameworks')} className="mt-4 btn btn-primary">Back to Frameworks</button>
        </div>
    );

    // Flatten controls from framework -> frameworkControls -> mappings -> control
    const allMappings = framework.frameworkControls.flatMap((fc: FrameworkControl) => fc.mappings);

    // Filter controls
    const filteredMappings = allMappings.filter((m: FrameworkMapping) => {
        if (filter === 'all') return true;
        if (filter === 'failed') return m.control.complianceChecks[0]?.status === 'FAIL';
        if (filter === 'manual') return m.control.automationLevel === 'MANUAL';
        if (filter === 'exception') return m.control.status === 'EXCEPTION';
        return true;
    });

    const stats = {
        total: allMappings.length,
        passed: allMappings.filter((m: FrameworkMapping) => m.control.status === 'COMPLIANT' || m.control.status === 'INTERNAL_APPROVED').length,
        failed: allMappings.filter((m: FrameworkMapping) => m.control.complianceChecks[0]?.status === 'FAIL').length,
        exceptions: allMappings.filter((m: FrameworkMapping) => m.control.status === 'EXCEPTION').length,
    };

    const readiness = stats.total > 0 ? Math.round((stats.passed / stats.total) * 100) : 0;

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Breadcrumbs & Actions */}
            <div className="flex justify-between items-center">
                <nav className="flex items-center gap-2 text-sm text-slate-500">
                    <Link href="/frameworks" className="hover:text-indigo-600 transition-colors">Frameworks</Link>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                    <span className="font-bold text-slate-900">{framework.name}</span>
                </nav>
                <div className="flex gap-3">
                    <button
                        onClick={() => alert("Auditor Pack Export is starting...")}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                        Export Auditor Pack
                    </button>
                    <button
                        onClick={() => alert("Entering Audit Mode...")}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
                        Audit Mode
                    </button>
                </div>
            </div>

            {/* Framework Header Card */}
            <div className="bg-white rounded-2xl p-8 border border-slate-200 shadow-sm flex items-center gap-8 bg-gradient-to-br from-white to-slate-50">
                <div className="w-20 h-20 rounded-2xl bg-indigo-600 flex flex-col items-center justify-center text-white shadow-lg shadow-indigo-200 shrink-0">
                    <span className="text-xl font-black">{framework.name.split(' ')[0]}</span>
                    <span className="text-[10px] font-bold uppercase tracking-tighter opacity-80">{framework.name.split(' ').slice(1).join(' ')}</span>
                </div>
                <div className="flex-1">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">{framework.name}</h1>
                    <p className="text-slate-500 mt-1 max-w-2xl text-sm leading-relaxed">{framework.description}</p>
                    <div className="flex items-center gap-6 mt-6">
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Readiness</span>
                            <span className="text-xl font-black text-emerald-600">{readiness}%</span>
                        </div>
                        <div className="w-px h-8 bg-slate-200"></div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Controls</span>
                            <span className="text-xl font-black text-slate-800">{stats.total}</span>
                        </div>
                        <div className="w-px h-8 bg-slate-200"></div>
                        <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Exceptions</span>
                            <span className="text-xl font-black text-amber-500">{stats.exceptions}</span>
                        </div>
                    </div>
                </div>
                {/* Progress Circle Visual */}
                <div className="relative w-24 h-24 shrink-0 hidden md:block">
                    <svg className="w-full h-full transform -rotate-90">
                        <circle cx="48" cy="48" r="40" stroke="#f1f5f9" strokeWidth="8" fill="transparent" />
                        <circle cx="48" cy="48" r="40" stroke="#10b981" strokeWidth="8" fill="transparent" strokeDasharray={2 * Math.PI * 40} strokeDashoffset={2 * Math.PI * 40 * (1 - readiness / 100)} strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-lg font-black text-slate-800">{readiness}%</span>
                    </div>
                </div>
            </div>

            {/* Quick Filters */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {(['all', 'failed', 'manual', 'exception'] as const).map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border shadow-sm ${filter === f
                                ? 'bg-slate-900 text-white border-slate-900'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                                }`}
                        >
                            {f.toUpperCase()}
                        </button>
                    ))}
                </div>
                <div className="text-xs text-slate-400 font-medium">
                    Showing {filteredMappings.length} of {stats.total} Controls
                </div>
            </div>

            {/* Controls Table - Auditor View */}
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
                <table className="w-full text-left">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-24">Ref</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Title & Requirement</th>
                            <th className="px-10 py-[18px] text-[10px] font-black text-slate-400 uppercase tracking-widest w-32">Status</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-28">Evidence</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-24">Risk</th>
                            <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest w-16"></th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {filteredMappings.map((m: FrameworkMapping) => (
                            <tr
                                key={m.id}
                                className="hover:bg-slate-50/50 transition-all cursor-pointer group"
                                onClick={() => router.push(`/controls/${m.control.id}`)}
                            >
                                <td className="px-6 py-5 align-top">
                                    <span className="text-xs font-mono font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                                        {m.controlCode || m.control.controlCode}
                                    </span>
                                </td>
                                <td className="px-6 py-5 align-top">
                                    <div className="max-w-xl">
                                        <p className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors uppercase tracking-tight">{m.control.title}</p>
                                        <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">{m.control.description}</p>
                                    </div>
                                </td>
                                <td className="px-6 py-5 align-top">
                                    <div className="flex flex-col gap-1.5">
                                        <span className={`inline-flex px-2.5 py-1 text-[10px] font-black rounded-full border shadow-sm ${getStatusColor(m.control.status)}`}>
                                            {formatStatusLabel(m.control.status)}
                                        </span>
                                        {m.control.complianceChecks[0] && (
                                            <div className="flex items-center gap-1 mt-0.5">
                                                <div className={`w-1.5 h-1.5 rounded-full ${m.control.complianceChecks[0].status === 'PASS' ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]' : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.5)]'}`}></div>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Automated</span>
                                            </div>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-5 align-top">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center border border-slate-100">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /></svg>
                                        </div>
                                        <span className="text-sm font-bold text-slate-700">{m.control._count?.evidence || 0}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5 align-top">
                                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">Medium</span>
                                </td>
                                <td className="px-6 py-5 align-top text-right">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300 group-hover:text-indigo-500 transition-all"><path d="m9 18 6-6-6-6" /></svg>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
