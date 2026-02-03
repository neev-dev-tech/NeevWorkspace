"use client";

import { useState, useEffect } from 'react';

interface Asset {
    id: string;
    name: string;
    type: string;
    criticality: string;
    owner?: string;
    status?: string;
    controls?: { control: { controlCode: string; title: string } }[];
}

export default function AssetsPage() {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

    useEffect(() => {
        fetch('/api/assets')
            .then(res => res.json())
            .then(data => {
                setAssets(data.assets || []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const getCriticalityBadge = (criticality: string) => {
        switch (criticality?.toUpperCase()) {
            case 'CRITICAL': return 'bg-red-100 text-red-700';
            case 'HIGH': return 'bg-orange-100 text-orange-700';
            case 'MEDIUM': return 'bg-amber-100 text-amber-700';
            case 'LOW': return 'bg-green-100 text-green-700';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const getTypeBadge = (type: string) => {
        switch (type?.toUpperCase()) {
            case 'SERVER': return 'bg-blue-100 text-blue-700';
            case 'DATABASE': return 'bg-purple-100 text-purple-700';
            case 'APPLICATION': return 'bg-indigo-100 text-indigo-700';
            case 'NETWORK': return 'bg-cyan-100 text-cyan-700';
            case 'ENDPOINT': return 'bg-teal-100 text-teal-700';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-slate-900">Assets</h1>
                    <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                        {assets.length}
                    </span>
                </div>
                <button
                    onClick={() => {
                        // Creating a temporary mock asset for demo purposes since we don't have a Create Form yet
                        /* In a real app, this would open a CreateAssetModal */
                        alert("Add Asset Feature coming soon! (Wireframe Mode)");
                    }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                    Add Asset
                </button>
            </div>

            {/* Asset Grid */}
            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
            ) : assets.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-slate-400"><rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" /></svg>
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">No Assets Yet</h3>
                    <p className="text-sm text-slate-500 mb-4">Add your first asset to start tracking security posture.</p>
                    <button
                        onClick={() => alert("Add Asset Feature coming soon! (Wireframe Mode)")}
                        className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
                        Add Asset
                    </button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {assets.map((asset) => (
                        <div
                            key={asset.id}
                            onClick={() => setSelectedAsset(asset)}
                            className="bg-white rounded-xl border border-slate-200 p-5 hover:shadow-lg hover:border-indigo-200 transition-all cursor-pointer group"
                        >
                            <div className="flex items-start justify-between mb-3">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center group-hover:bg-indigo-50 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-slate-500 group-hover:text-indigo-600"><rect width="20" height="14" x="2" y="3" rx="2" /><line x1="8" x2="16" y1="21" y2="21" /><line x1="12" x2="12" y1="17" y2="21" /></svg>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-slate-900">{asset.name}</h3>
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${getTypeBadge(asset.type)}`}>
                                            {asset.type}
                                        </span>
                                    </div>
                                </div>
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getCriticalityBadge(asset.criticality)}`}>
                                    {asset.criticality}
                                </span>
                            </div>
                            <div className="flex items-center justify-between text-sm text-slate-500">
                                <span>Owner: {asset.owner || 'Unassigned'}</span>
                                <span className="text-xs">{asset.controls?.length || 0} Controls</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Asset Detail Modal */}
            {selectedAsset && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-indigo-50 flex justify-between items-center">
                            <div>
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getCriticalityBadge(selectedAsset.criticality)}`}>
                                    {selectedAsset.criticality}
                                </span>
                                <h2 className="text-xl font-bold text-slate-900 mt-2">{selectedAsset.name}</h2>
                            </div>
                            <button onClick={() => setSelectedAsset(null)} className="text-slate-400 hover:text-slate-600 transition-colors p-1" aria-label="Close asset detail">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Type</h4>
                                    <span className={`text-sm font-medium px-2 py-1 rounded ${getTypeBadge(selectedAsset.type)}`}>
                                        {selectedAsset.type}
                                    </span>
                                </div>
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Owner</h4>
                                    <p className="text-sm font-medium text-slate-900">{selectedAsset.owner || 'Unassigned'}</p>
                                </div>
                            </div>

                            {/* Applied Controls */}
                            <div>
                                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Applied Controls</h4>
                                {selectedAsset.controls && selectedAsset.controls.length > 0 ? (
                                    <div className="space-y-2">
                                        {selectedAsset.controls.map((mapping, idx) => (
                                            <div key={idx} className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                                                <span className="text-xs font-mono font-semibold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded">
                                                    {mapping.control.controlCode}
                                                </span>
                                                <span className="text-sm text-slate-700">{mapping.control.title}</span>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-500 italic">No controls linked</p>
                                )}
                            </div>
                        </div>
                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                            <button onClick={() => setSelectedAsset(null)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Close</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
