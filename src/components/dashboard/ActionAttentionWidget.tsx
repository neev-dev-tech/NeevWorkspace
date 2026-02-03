
"use client";
import React, { useState } from 'react';

type Tab = 'Policies' | 'Evidence Tasks' | 'Automated Tests';

export function ActionAttentionWidget() {
    const [activeTab, setActiveTab] = useState<Tab>('Policies');

    // Counts for tabs
    const counts = {
        'Policies': 31,
        'Evidence Tasks': 50,
        'Automated Tests': 51
    };

    const tabs: Tab[] = ['Policies', 'Evidence Tasks', 'Automated Tests'];

    // Mock data for the view
    const items = [
        {
            id: 1,
            title: 'Information Security (IS) Policy',
            sub: 'GOV',
            status: 'Pending',
        },
        {
            id: 2,
            title: 'Antivirus Policy',
            sub: 'IT',
            status: 'Pending',
        },
        {
            id: 3,
            title: 'Mobile Device and Teleworking Policy',
            sub: 'IT',
            status: 'Pending',
        },
        {
            id: 4,
            title: 'Threat Intelligence Policy',
            sub: 'IT',
            status: 'Pending',
        }
    ];

    return (
        <div className="bg-white rounded-xl p-8 shadow-sm border border-slate-100 h-full flex flex-col">
            <h3 className="text-lg font-bold text-slate-800 mb-6">Jobs that need your attention</h3>

            {/* Pill Tabs */}
            <div className="flex gap-2 mb-6">
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeTab === tab
                                ? 'bg-slate-200 text-slate-900'
                                : 'bg-transparent text-slate-500 hover:bg-slate-50'
                            }`}
                    >
                        {tab} <span className={`ml-1 text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab ? 'bg-slate-900 text-white' : 'bg-slate-200 text-slate-600'}`}>{counts[tab]}</span>
                    </button>
                ))}
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                {items.map((item) => (
                    <div key={item.id} className="p-5 border border-slate-100 rounded-xl bg-white hover:border-slate-200 transition-colors shadow-sm flex items-center justify-between group">
                        <div>
                            <p className="font-semibold text-slate-800 text-sm">{item.title}</p>
                            <div className="flex items-center gap-2 mt-2">
                                <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">- {item.sub}</span>
                            </div>
                        </div>
                        <button className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition-colors opacity-90 group-hover:opacity-100">
                            Resolve
                        </button>
                    </div>
                ))}
            </div>

            <div className="pt-4 mt-auto">
                <button className="text-indigo-600 text-sm font-medium hover:underline">View All</button>
            </div>
        </div>
    );
}
