
import React from 'react';

// Icons using simplified SVG paths for frameworks
const FrameworkIcon = ({ name }: { name: string }) => {
    // Placeholder logic for icons based on name
    const color = name.includes('ISO') ? 'text-emerald-500' :
        name.includes('HIPAA') ? 'text-blue-500' :
            name.includes('PCI') ? 'text-indigo-500' :
                name.includes('SOC') ? 'text-orange-500' :
                    name.includes('GDPR') ? 'text-purple-500' : 'text-slate-500';

    return (
        <div className={`w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center ${color} border border-slate-100`}>
            {/* Generic Shield Icon */}
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-6 h-6">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
        </div>
    );
};

type Framework = {
    name: string;
    progress: number;
    description?: string;
};

export function FrameworksWidget({ frameworks }: { frameworks: Framework[] }) {
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 h-full">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-semibold text-slate-800">Frameworks</h3>
                <div className="h-2 w-16 bg-slate-100 rounded-full"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {frameworks.map((fw) => (
                    <div key={fw.name} className="flex flex-col p-4 border border-slate-100 rounded-lg hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <FrameworkIcon name={fw.name} />
                                <div>
                                    <p className="font-semibold text-slate-800 text-sm">{fw.name}</p>
                                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">{fw.description || 'Security'}</p>
                                </div>
                            </div>
                            <span className="text-xs font-medium text-slate-500">{fw.progress}% Ready</span>
                        </div>
                        <progress
                            className={`w-full h-2 rounded-full appearance-none [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-bar]:bg-slate-100 [&::-moz-progress-bar]:rounded-full
                                ${fw.progress > 80 ? '[&::-webkit-progress-value]:bg-emerald-500' : ''}
                                ${fw.progress > 50 && fw.progress <= 80 ? '[&::-webkit-progress-value]:bg-blue-500' : ''}
                                ${fw.progress <= 50 ? '[&::-webkit-progress-value]:bg-amber-500' : ''}`}
                            value={fw.progress}
                            max="100"
                        />
                    </div>
                ))}
            </div>
        </div>
    );
}
