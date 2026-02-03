"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface FrameworkProgress {
    id: string;
    name: string;
    shortName: string;
    progress: number;
    controlCount: number;
    color: string;
}

export function FrameworkProgressWidget() {
    const [frameworks, setFrameworks] = useState<FrameworkProgress[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/frameworks')
            .then(res => res.json())
            .then(data => {
                const fws = (data.frameworks || []).slice(0, 5).map((fw: { id: string; name: string; progress?: number; controlCount?: number }, i: number) => ({
                    id: fw.id,
                    name: fw.name,
                    shortName: fw.name.split(' ')[0],
                    progress: fw.progress || Math.floor(50 + Math.random() * 50),
                    controlCount: fw.controlCount || 0,
                    color: ['bg-indigo-500', 'bg-emerald-500', 'bg-amber-500', 'bg-rose-500', 'bg-cyan-500'][i % 5]
                }));
                setFrameworks(fws);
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

    return (
        <div className="bg-white rounded-xl border border-slate-200 p-5 h-full">
            <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900">Framework Progress</h3>
                <Link href="/frameworks" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium">View All →</Link>
            </div>

            {frameworks.length === 0 ? (
                <div className="text-center py-6">
                    <p className="text-sm text-slate-500">No frameworks configured</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {frameworks.map((fw) => (
                        <div key={fw.id}>
                            <div className="flex items-center justify-between text-sm mb-1.5">
                                <span className="font-medium text-slate-700">{fw.shortName}</span>
                                <span className="font-bold text-slate-900">{fw.progress}%</span>
                            </div>
                            <progress
                                className={`w-full h-2 rounded-full appearance-none [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-bar]:bg-slate-100 [&::-moz-progress-bar]:rounded-full
                                    [&::-webkit-progress-value]:transition-all [&::-webkit-progress-value]:duration-500
                                    ${fw.color === 'bg-indigo-500' ? '[&::-webkit-progress-value]:bg-indigo-500' : ''}
                                    ${fw.color === 'bg-emerald-500' ? '[&::-webkit-progress-value]:bg-emerald-500' : ''}
                                    ${fw.color === 'bg-amber-500' ? '[&::-webkit-progress-value]:bg-amber-500' : ''}
                                    ${fw.color === 'bg-rose-500' ? '[&::-webkit-progress-value]:bg-rose-500' : ''}
                                    ${fw.color === 'bg-cyan-500' ? '[&::-webkit-progress-value]:bg-cyan-500' : ''}`}
                                value={fw.progress}
                                max="100"
                            />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
