"use client";

import { useState, useEffect } from 'react';

interface AutomationStats {
    totalControls: number;
    automatedControls: number;
    manualControls: number;
    partialControls: number;
    percentage: number;
}

export function AutomationCoverageWidget() {
    const [stats, setStats] = useState<AutomationStats>({
        totalControls: 0,
        automatedControls: 0,
        manualControls: 0,
        partialControls: 0,
        percentage: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/controls')
            .then(res => res.json())
            .then(data => {
                const controls = data.controls || [];
                const automated = controls.filter((c: { automationStatus?: string }) => c.automationStatus === 'AUTOMATED').length;
                const partial = controls.filter((c: { automationStatus?: string }) => c.automationStatus === 'PARTIAL').length;
                const manual = controls.filter((c: { automationStatus?: string }) => !c.automationStatus || c.automationStatus === 'MANUAL').length;
                const total = controls.length;

                setStats({
                    totalControls: total,
                    automatedControls: automated,
                    partialControls: partial,
                    manualControls: manual,
                    percentage: total > 0 ? Math.round((automated / total) * 100) : 0
                });
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="bg-white rounded-xl border border-slate-200 p-5 h-full flex items-center justify-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    const getStatusColor = (percentage: number) => {
        if (percentage >= 80) return 'text-emerald-600';
        if (percentage >= 50) return 'text-amber-600';
        return 'text-rose-600';
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 p-5 h-full">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900">Automation Coverage</h3>
                <a href="/integrations" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">Configure →</a>
            </div>

            <div className="flex items-center gap-4 mb-4">
                <div className="relative w-20 h-20">
                    <svg viewBox="0 0 36 36" className="transform -rotate-90">
                        <circle
                            cx="18"
                            cy="18"
                            r="16"
                            fill="none"
                            stroke="#e2e8f0"
                            strokeWidth="3"
                        />
                        <circle
                            cx="18"
                            cy="18"
                            r="16"
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="3"
                            strokeDasharray={`${stats.percentage} 100`}
                            strokeLinecap="round"
                        />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className={`text-lg font-bold ${getStatusColor(stats.percentage)}`}>{stats.percentage}%</span>
                    </div>
                </div>
                <div className="flex-1">
                    <p className="text-2xl font-bold text-slate-900">{stats.automatedControls}</p>
                    <p className="text-xs text-slate-500">of {stats.totalControls} controls automated</p>
                </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
                <div className="bg-emerald-50 rounded-lg p-2">
                    <p className="text-lg font-bold text-emerald-700">{stats.automatedControls}</p>
                    <p className="text-[10px] text-emerald-600 uppercase font-medium">Auto</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-2">
                    <p className="text-lg font-bold text-amber-700">{stats.partialControls}</p>
                    <p className="text-[10px] text-amber-600 uppercase font-medium">Partial</p>
                </div>
                <div className="bg-slate-50 rounded-lg p-2">
                    <p className="text-lg font-bold text-slate-700">{stats.manualControls}</p>
                    <p className="text-[10px] text-slate-600 uppercase font-medium">Manual</p>
                </div>
            </div>
        </div>
    );
}
