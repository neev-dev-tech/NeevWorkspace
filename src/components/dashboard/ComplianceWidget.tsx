"use client";
import React, { useState } from 'react';

type ComplianceStats = {
    percentage: number;
    nonCompliantCount: number;
    policiesStatus: number;
    evidenceStatus: number;
    testsStatus: number;
};

type Framework = 'ISO 27001' | 'SOC 2' | 'PCI DSS' | 'NIST CSF';

export function ComplianceWidget({ stats }: { stats: ComplianceStats }) {
    const [viewMode, setViewMode] = useState<'donut' | 'trend'>('donut');

    // Mock trend data
    const trendData = [65, 68, 72, 75, 74, 80, 82, 85, 88, 92];

    const [activeFramework, setActiveFramework] = useState<Framework>('ISO 27001');

    // Mock data for frameworks - in real app this would come from props
    // Using simple modifiers to fake variation between tabs
    const getFrameworkStats = (fw: Framework) => {
        const modifier = fw === 'ISO 27001' ? 0 : fw === 'SOC 2' ? -15 : fw === 'PCI DSS' ? -25 : -5;
        const base = stats.percentage + modifier;
        const percent = Math.max(0, Math.min(100, base));

        return {
            percent,
            controls: fw === 'ISO 27001' ? 114 : fw === 'SOC 2' ? 65 : 250,
            controlsPassed: Math.round((percent / 100) * (fw === 'ISO 27001' ? 114 : fw === 'SOC 2' ? 65 : 250))
        };
    };

    const currentStats = getFrameworkStats(activeFramework);

    // Calculate circle path
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (currentStats.percent / 100) * circumference;

    return (
        <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-100 h-full flex flex-col relative">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-900">Compliance Progress</h3>
                    <p className="text-xs text-slate-500 mt-1">Track readiness across standards</p>
                </div>
                <button
                    onClick={() => setViewMode(prev => prev === 'donut' ? 'trend' : 'donut')}
                    className={`flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-md border transition-colors uppercase tracking-wide ${viewMode === 'trend'
                        ? 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-700'
                        : 'text-indigo-600 bg-indigo-50 border-indigo-100 hover:bg-indigo-100'
                        }`}>
                    {viewMode === 'donut' ? 'View Trend' : 'View Circle'}
                    {viewMode === 'donut' ? (
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>
                    ) : (
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
                    )}
                </button>
            </div>

            {/* Framework Tabs */}
            <div className="flex bg-slate-100/80 p-1 rounded-xl mb-8">
                {(['ISO 27001', 'SOC 2', 'PCI DSS', 'NIST CSF'] as Framework[]).map(fw => (
                    <button
                        key={fw}
                        onClick={() => setActiveFramework(fw)}
                        className={`flex-1 py-2 text-[11px] font-bold rounded-lg transition-all ${activeFramework === fw
                            ? 'bg-white text-indigo-600 shadow-sm ring-1 ring-slate-200'
                            : 'text-slate-500 hover:text-slate-700 hover:bg-white/50'
                            }`}
                    >
                        {fw}
                    </button>
                ))}
            </div>

            <div className="flex-1 flex flex-col items-center justify-center relative w-full">
                {viewMode === 'donut' ? (
                    /* Donut Chart */
                    <div className="relative w-64 h-64 flex items-center justify-center group cursor-pointer animate-in fade-in zoom-in duration-300">
                        {/* Background Circle */}
                        <svg className="transform -rotate-90 w-full h-full">
                            <circle
                                cx="128"
                                cy="128"
                                r={radius}
                                stroke="#f1f5f9"
                                strokeWidth="20"
                                fill="transparent"
                            />
                            {/* Progress Circle */}
                            <circle
                                cx="128"
                                cy="128"
                                r={radius}
                                stroke={currentStats.percent > 80 ? "#10b981" : currentStats.percent > 50 ? "#f59e0b" : "#ef4444"}
                                strokeWidth="20"
                                fill="transparent"
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                                strokeLinecap="round"
                                className="transition-all duration-1000 ease-out"
                            />
                        </svg>
                        {/* Inner Text */}
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-sm text-slate-500 font-medium mb-1">Ready</span>
                            <span className={`text-5xl font-bold ${currentStats.percent > 80 ? "text-emerald-600" : "text-slate-900"}`}>{currentStats.percent}%</span>
                            <span className="text-xs text-slate-400 mt-2 font-medium">{currentStats.controlsPassed} / {currentStats.controls} Controls</span>
                        </div>
                    </div>
                ) : (
                    /* Trend Chart (Simple SVG Implementation) */
                    <div className="w-full h-64 p-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <div className="h-full w-full flex items-end justify-between gap-2 relative">
                            {/* Grid lines */}
                            <div className="absolute inset-x-0 top-0 border-t border-slate-100 border-dashed"></div>
                            <div className="absolute inset-x-0 top-1/2 border-t border-slate-100 border-dashed"></div>
                            <div className="absolute inset-x-0 bottom-0 border-t border-slate-100"></div>

                            {/* Bars/Points */}
                            {trendData.map((val, i) => (
                                <div key={i} className="flex flex-col items-center gap-2 group relative h-full justify-end flex-1">
                                    <svg className="w-full h-full max-w-[24px]" viewBox="0 0 24 100" preserveAspectRatio="none">
                                        <rect
                                            x="0"
                                            y={100 - val}
                                            width="24"
                                            height={val}
                                            rx="2"
                                            className={`transition-all duration-500 ${i === trendData.length - 1 ? 'fill-indigo-600' : 'fill-indigo-100 hover:fill-indigo-300'}`}
                                        />
                                    </svg>
                                    <span className="text-[10px] text-slate-400 font-medium absolute -bottom-6">W{i + 1}</span>
                                    {/* Tooltip */}
                                    <div className="absolute -top-8 bg-slate-800 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                        {val}% Compliance
                                    </div>
                                </div>
                            ))}
                        </div>
                        <p className="text-center text-xs text-slate-400 mt-8 font-medium">Last 10 Weeks Trend</p>
                    </div>
                )}
            </div>

            {/* Bottom Indicators - Now Context aware */}
            <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-50">
                <div className="flex flex-col items-center text-center group">
                    <span className="text-2xl font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{stats.policiesStatus}%</span>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">Policies</span>
                </div>

                <div className="flex flex-col items-center text-center group">
                    <span className="text-2xl font-bold text-slate-800 group-hover:text-amber-600 transition-colors">{stats.evidenceStatus}%</span>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">Evidence</span>
                </div>

                <div className="flex flex-col items-center text-center group">
                    <span className="text-2xl font-bold text-slate-800 group-hover:text-emerald-600 transition-colors">{stats.testsStatus}%</span>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold mt-1">Tests</span>
                </div>
            </div>
        </div>
    );
}
