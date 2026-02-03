'use client';

import React from 'react';

export function AuditReadinessWidget() {
    const audits = [
        { id: 1, name: 'SOC 2 Type II', date: '2026-03-15', status: 'Pre-Audit', progress: 85, color: 'indigo' },
        { id: 2, name: 'ISO 27001 Survelliance', date: '2026-05-20', status: 'Scheduled', progress: 40, color: 'emerald' },
        { id: 3, name: 'PCI DSS v4.0', date: '2026-08-10', status: 'Planning', progress: 12, color: 'blue' },
    ];

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-sm font-bold text-slate-800 tracking-tight uppercase tracking-widest">Audit Readiness Timeline</h3>
                <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">3 Upcoming</span>
            </div>

            <div className="space-y-6 flex-1">
                {audits.map((audit) => {
                    const daysLeft = Math.ceil((new Date(audit.date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
                    return (
                        <div key={audit.id} className="relative pl-6 border-l-2 border-slate-100 pb-2">
                            <div className={`absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-4 border-${audit.color}-500 shadow-sm shadow-${audit.color}-200`}></div>

                            <div className="flex justify-between items-start">
                                <div>
                                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{audit.name}</h4>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{audit.status} • {new Date(audit.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                </div>
                                <div className="text-right text-[10px] font-black uppercase text-indigo-600">
                                    T-{daysLeft} Days
                                </div>
                            </div>

                            <div className="mt-3 flex items-center gap-3">
                                <progress
                                    className={`w-full h-1.5 rounded-full appearance-none [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-bar]:bg-slate-100 [&::-moz-progress-bar]:rounded-full
                                        [&::-webkit-progress-value]:transition-all [&::-webkit-progress-value]:duration-1000
                                        ${audit.color === 'indigo' ? '[&::-webkit-progress-value]:bg-indigo-500' : ''}
                                        ${audit.color === 'emerald' ? '[&::-webkit-progress-value]:bg-emerald-500' : ''}
                                        ${audit.color === 'blue' ? '[&::-webkit-progress-value]:bg-blue-500' : ''}`}
                                    value={audit.progress}
                                    max="100"
                                />
                                <span className={`text-[10px] font-black text-${audit.color}-600`}>{audit.progress}%</span>
                            </div>
                        </div>
                    );
                })}
            </div>

            <button className="mt-4 w-full py-2 bg-slate-50 text-[10px] font-black text-slate-500 uppercase tracking-widest rounded-lg hover:bg-slate-100 transition-colors border border-slate-100">
                View Audit Calendar
            </button>
        </div>
    );
}
