"use client";

import React from 'react';

type ExecutiveSummaryProps = {
    auditReadiness: number;
    highRiskCount: number;
    expiringExceptions: number;
    evidenceCoverage: number;
};

export function ExecutiveSummary({
    auditReadiness = 62,
    highRiskCount = 6,
    expiringExceptions = 2,
    evidenceCoverage = 88
}: Partial<ExecutiveSummaryProps>) {

    return (
        <div className="bg-slate-900 rounded-xl p-6 shadow-xl border border-slate-800 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-center">

            {/* Audit Readiness */}
            <div className="flex items-center gap-4 lg:border-r lg:border-slate-800 lg:pr-6">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                </div>
                <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-0.5">Audit Readiness</p>
                    <div className="flex items-center gap-3">
                        <span className={`text-2xl font-bold ${auditReadiness > 80 ? 'text-white' : 'text-white'}`}>{auditReadiness}%</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wide border ${auditReadiness > 80 ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : 'bg-amber-500/20 text-amber-400 border-amber-500/30'}`}>
                            {auditReadiness > 80 ? 'On Track' : 'At Risk'}
                        </span>
                    </div>
                </div>
            </div>

            {/* High Risks */}
            <div className="flex items-center gap-4 lg:border-r lg:border-slate-800 lg:pr-6">
                <div className="w-12 h-12 rounded-full bg-rose-500/10 flex items-center justify-center border border-rose-500/20 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-rose-400"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                </div>
                <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-0.5">High-Risk Findings</p>
                    <p className="text-2xl font-bold text-white">{highRiskCount} <span className="text-sm font-medium text-rose-400">open</span></p>
                </div>
            </div>

            {/* Expiring Exceptions */}
            <div className="flex items-center gap-4 lg:border-r lg:border-slate-800 lg:pr-6">
                <div className="w-12 h-12 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
                </div>
                <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-0.5">Expiring Exceptions</p>
                    <p className="text-2xl font-bold text-white">{expiringExceptions} <span className="text-sm font-medium text-amber-500">active</span></p>
                </div>
            </div>

            {/* Evidence Coverage */}
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-500/10 flex items-center justify-center border border-blue-500/20 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-400"><path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><circle cx="10" cy="16" r="4" /><path d="m14 20 3 3 5-5" /></svg>
                </div>
                <div>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mb-0.5">Evidence Coverage</p>
                    <p className="text-2xl font-bold text-white">{evidenceCoverage}% <span className="text-sm font-medium text-blue-400">automated</span></p>
                </div>
            </div>

        </div>
    );
}
