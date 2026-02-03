'use client';

import { useState } from 'react';
import { runSimulation } from '@/actions/simulation';
import { Play, ShieldAlert, Loader2, CheckCircle2 } from 'lucide-react';

export function SimulationPanel() {
    const [isLoading, setIsLoading] = useState(false);
    const [lastResult, setLastResult] = useState<{ success: boolean; count?: number; error?: string } | null>(null);

    const handleSimulation = async (type: 'RANSOMWARE' | 'INSIDER_THREAT' | 'AUDIT_PREP') => {
        setIsLoading(true);
        setLastResult(null);

        const result = await runSimulation(type);

        setLastResult(result);
        setIsLoading(false);
    };

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                    <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                    <h2 className="text-lg font-bold text-slate-900">Synthetic Simulation</h2>
                    <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">Generative Digital Twin</p>
                </div>
            </div>

            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
                Trigger AI-generated scenarios to test the platform&apos;s response capabilities.
                These simulations inject causal chains of logs, alerts, and evidence into the system.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <ScenarioCard
                    title="Ransomware Attack"
                    description="Simulates a crypto-locker infection spreading across endpoints."
                    icon="💀"
                    onClick={() => handleSimulation('RANSOMWARE')}
                    disabled={isLoading}
                />
                <ScenarioCard
                    title="Insider Threat"
                    description="Simulates a privileged user exfiltrating sensitive data."
                    icon="🕵️"
                    onClick={() => handleSimulation('INSIDER_THREAT')}
                    disabled={isLoading}
                />
                <ScenarioCard
                    title="Audit Preparation"
                    description="Generates perfect compliance evidence (Happy Path)."
                    icon="📋"
                    onClick={() => handleSimulation('AUDIT_PREP')}
                    disabled={isLoading}
                />
            </div>

            {isLoading && (
                <div className="mt-6 flex items-center justify-center gap-2 text-indigo-600 animate-pulse">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span className="text-sm font-semibold">AI is generating scenario events...</span>
                </div>
            )}

            {lastResult && (
                <div className={`mt-6 p-4 rounded-lg flex items-center gap-3 ${lastResult.success ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                    {lastResult.success ? <CheckCircle2 className="w-5 h-5" /> : <ShieldAlert className="w-5 h-5" />}
                    <div className="text-sm font-medium">
                        {lastResult.success
                            ? `Simulation complete! Injected ${lastResult.count} events into the timeline.`
                            : `Simulation failed: ${lastResult.error}`
                        }
                    </div>
                </div>
            )}
        </div>
    );
}

function ScenarioCard({ title, description, icon, onClick, disabled }: {
    title: string;
    description: string;
    icon: string;
    onClick: () => void;
    disabled: boolean;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className="flex flex-col items-start p-4 rounded-lg border border-slate-200 hover:border-indigo-300 hover:bg-slate-50 transition-all text-left disabled:opacity-50 disabled:cursor-not-allowed group"
        >
            <span className="text-2xl mb-3 grayscale group-hover:grayscale-0 transition-all">{icon}</span>
            <span className="font-bold text-slate-900 text-sm mb-1 group-hover:text-indigo-600 transition-colors">{title}</span>
            <span className="text-xs text-slate-500 leading-normal">{description}</span>
            <div className="mt-4 flex items-center gap-1 text-[10px] font-bold text-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity">
                <Play className="w-3 h-3 fill-current" /> RUN SCENARIO
            </div>
        </button>
    );
}
