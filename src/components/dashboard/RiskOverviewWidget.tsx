"use client";

type RiskData = {
    critical: number;
    high: number;
    medium: number;
    low: number;
};

export function RiskOverviewWidget({ data }: { data: RiskData }) {

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 h-full flex flex-col">
            <div className="flex justify-between items-start mb-6">
                <div>
                    <h3 className="text-lg font-bold text-slate-900">Risk Profile</h3>
                    <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6" /><polyline points="17 6 23 6 23 12" /></svg>
                            Improving (30d)
                        </span>
                    </div>
                </div>
                <button className="text-slate-400 hover:text-indigo-600 transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" /></svg>
                </button>
            </div>

            {/* Risk Counts */}
            <div className="grid grid-cols-4 gap-3 flex-1 content-center">
                <div className="bg-white border border-red-200 p-2 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow flex flex-col justify-center h-24">
                    <p className="text-[11px] text-slate-600 font-bold mb-1">Critical</p>
                    <p className="text-2xl font-bold text-red-600">{data.critical}</p>
                </div>
                <div className="bg-white border border-orange-200 p-2 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow flex flex-col justify-center h-24">
                    <p className="text-[11px] text-slate-600 font-bold mb-1">High</p>
                    <p className="text-2xl font-bold text-orange-600">{data.high}</p>
                </div>
                <div className="bg-white border border-yellow-200 p-2 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow flex flex-col justify-center h-24">
                    <p className="text-[11px] text-slate-600 font-bold mb-1">Medium</p>
                    <p className="text-2xl font-bold text-yellow-600">{data.medium}</p>
                </div>
                <div className="bg-white border border-green-200 p-2 rounded-xl text-center shadow-sm hover:shadow-md transition-shadow flex flex-col justify-center h-24">
                    <p className="text-[11px] text-slate-600 font-bold mb-1">Low</p>
                    <p className="text-2xl font-bold text-emerald-600">{data.low}</p>
                </div>
            </div>
        </div>
    );
}
