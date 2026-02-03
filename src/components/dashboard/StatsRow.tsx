
import React from 'react';

type StatsProps = {
    openRisks: number;
    vendorsNotAssessed: number;
    employeesAtRisk: number;
    auditsInProgress: number;
    trustVaultViews: number;
};

export function StatsRow({ stats }: { stats: StatsProps }) {
    const items = [
        { label: 'Open Risks', value: stats.openRisks, color: 'text-gray-900' },
        { label: 'Vendors not Assessed', value: stats.vendorsNotAssessed, color: 'text-gray-900' },
        { label: 'Employees at Risk', value: stats.employeesAtRisk, color: 'text-gray-900' },
        { label: 'Audits in Progress', value: stats.auditsInProgress, color: 'text-gray-900' },
        { label: 'Trust Vault Views', value: stats.trustVaultViews, color: 'text-gray-900', border: true },
    ];

    return (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {items.map((item, idx) => (
                <div key={idx} className="bg-white rounded-xl p-5 border border-slate-100 shadow-sm flex flex-col justify-between h-24">
                    <p className="text-sm font-medium text-slate-500">{item.label}</p>
                    <p className={`text-3xl font-bold ${item.color}`}>{item.value}</p>
                </div>
            ))}
        </div>
    );
}
