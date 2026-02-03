'use client';

import { useState } from 'react';

interface Risk {
    id: string;
    riskId: string;
    description: string;
    likelihood: number;
    impact: number;
    owner?: { fullName: string };
}

interface RiskHeatmapProps {
    risks: Risk[];
}

export function RiskHeatmap({ risks }: RiskHeatmapProps) {
    const [selectedCell, setSelectedCell] = useState<{ l: number; i: number } | null>(null);

    // Helper to get risks for a specific cell
    const getRisksForCell = (likelihood: number, impact: number) => {
        return risks.filter((r) => r.likelihood === likelihood && r.impact === impact);
    };

    // Helper to get color class based on score
    const getCellColor = (likelihood: number, impact: number) => {
        const score = likelihood * impact;
        if (score >= 15) return 'bg-red-500 hover:bg-red-600 text-white'; // Critical
        if (score >= 10) return 'bg-orange-400 hover:bg-orange-500 text-white'; // High
        if (score >= 5) return 'bg-yellow-300 hover:bg-yellow-400 text-slate-800'; // Medium
        return 'bg-emerald-300 hover:bg-emerald-400 text-slate-800'; // Low
    };

    return (
        <div className="flex gap-8">
            {/* The Matrix */}
            <div className="relative">
                {/* Y-Axis Label */}
                <div className="absolute -left-12 top-0 bottom-8 flex items-center justify-center -rotate-90">
                    <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Likelihood</span>
                </div>

                <div className="grid grid-cols-5 gap-1 w-[500px] h-[400px]">
                    {/* Rows (Likelihood 5 down to 1) */}
                    {[5, 4, 3, 2, 1].map((likelihood) => (
                        <>
                            {/* Cells (Impact 1 to 5) */}
                            {[1, 2, 3, 4, 5].map((impact) => {
                                const cellRisks = getRisksForCell(likelihood, impact);
                                const count = cellRisks.length;
                                const isSelected = selectedCell?.l === likelihood && selectedCell?.i === impact;

                                return (
                                    <div
                                        key={`${likelihood}-${impact}`}
                                        onClick={() => setSelectedCell({ l: likelihood, i: impact })}
                                        className={`
                       relative flex items-center justify-center cursor-pointer transition-all rounded-sm border border-white/20
                       ${getCellColor(likelihood, impact)}
                       ${isSelected ? 'ring-4 ring-indigo-500/50 z-10 scale-105' : 'opacity-90 hover:opacity-100 scale-100'}
                     `}
                                    >
                                        {count > 0 && (
                                            <span className="font-bold text-lg">{count}</span>
                                        )}
                                    </div>
                                );
                            })}
                        </>
                    ))}
                </div>

                {/* X-Axis Label */}
                <div className="mt-4 text-center w-[500px]">
                    <span className="text-sm font-bold text-slate-500 uppercase tracking-wider">Impact</span>
                </div>

                {/* Axis Ticks */}
                <div className="flex justify-between w-[500px] px-4 text-xs text-slate-400 mt-1">
                    <span>Negligible (1)</span>
                    <span>Severe (5)</span>
                </div>
            </div>

            {/* Details Panel */}
            <div className="flex-1 bg-white border border-slate-200 rounded-xl p-6 shadow-sm min-w-[300px]">
                {selectedCell ? (
                    <div className="animate-in fade-in slide-in-from-left-4 duration-300">
                        <h3 className="text-lg font-bold text-slate-900 mb-2">
                            Impact: {selectedCell.i} / Likelihood: {selectedCell.l}
                        </h3>
                        <div className="mb-4">
                            <span className={`px-2 py-1 rounded text-xs font-bold uppercase ${(selectedCell.i * selectedCell.l) >= 15 ? 'bg-red-100 text-red-700' :
                                    (selectedCell.i * selectedCell.l) >= 10 ? 'bg-orange-100 text-orange-700' :
                                        'bg-slate-100 text-slate-700'
                                }`}>
                                Score: {selectedCell.i * selectedCell.l}
                            </span>
                        </div>

                        <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                            {getRisksForCell(selectedCell.l, selectedCell.i).length === 0 ? (
                                <p className="text-sm text-slate-400 italic">No risks in this category.</p>
                            ) : (
                                getRisksForCell(selectedCell.l, selectedCell.i).map(risk => (
                                    <div key={risk.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="text-xs font-mono text-slate-500">{risk.riskId}</span>
                                            {risk.owner && (
                                                <span className="text-[10px] bg-white border border-slate-200 px-1.5 py-0.5 rounded text-slate-500">
                                                    {risk.owner.fullName}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-slate-800 font-medium">{risk.description}</p>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="h-full flex flex-col items-center justify-center text-slate-400">
                        <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mb-4 opacity-50"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><line x1="3" x2="21" y1="9" y2="9" /><line x1="9" x2="9" y1="21" y2="9" /></svg>
                        <p className="text-sm font-medium">Select a cell to view risks</p>
                    </div>
                )}
            </div>
        </div>
    );
}
