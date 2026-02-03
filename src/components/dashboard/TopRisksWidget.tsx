"use client";

import Link from 'next/link';

// Mock data - in real app would come from props
const topRisks = [
    { id: 1, title: 'Data Breach', level: 'Critical', owner: 'IT Security' },
    { id: 2, title: 'Privileged Access Abuse', level: 'High', owner: 'Identity Team' },
    { id: 3, title: 'Vendor Supply Chain', level: 'High', owner: 'Procurement' }
];

export function TopRisksWidget() {
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-slate-900">Top Priorities</h3>
                <Link href="/risks" className="text-[10px] font-bold text-indigo-600 hover:text-indigo-800 uppercase tracking-wide bg-indigo-50 px-2 py-1 rounded border border-indigo-100 transition-colors">
                    View All
                </Link>
            </div>

            <div className="flex-1 overflow-y-auto pr-1">
                <div className="space-y-2">
                    {topRisks.map(risk => (
                        <div key={risk.id} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg cursor-pointer transition-all group border border-transparent hover:border-slate-100">
                            <div className="flex items-center gap-3">
                                <div className={`w-2 h-2 rounded-full ${risk.level === 'Critical' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]' : 'bg-orange-500'}`}></div>
                                <div>
                                    <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-600 transition-colors">{risk.title}</p>
                                    <p className="text-xs text-slate-400 font-medium">Owner: {risk.owner}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${risk.level === 'Critical' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                                    {risk.level}
                                </span>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-300 group-hover:text-indigo-400 transition-colors"><polyline points="9 18 15 12 9 6" /></svg>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
