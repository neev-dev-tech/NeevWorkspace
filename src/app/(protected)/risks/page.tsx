'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getRisks, createRisk } from '@/actions/risks';
import { useToast } from '@/components/ui/toast';
import { RiskHeatmap } from '@/components/risks/RiskHeatmap';

function getRiskLevel(score: number) {
    if (score >= 15) return { label: 'CRITICAL', color: 'bg-red-100 text-red-800 border-red-200' };
    if (score >= 10) return { label: 'HIGH', color: 'bg-orange-100 text-orange-800 border-orange-200' };
    if (score >= 5) return { label: 'MEDIUM', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' };
    return { label: 'LOW', color: 'bg-green-100 text-green-800 border-green-200' };
}

export default function RisksPage() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [risks, setRisks] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [viewMode, setViewMode] = useState<'list' | 'heatmap'>('list');

    // Form State
    const [formData, setFormData] = useState({
        description: '',
        likelihood: 1,
        impact: 1,
        ownerId: ''
    });

    const fetchData = useCallback(async () => {
        if (user?.organizationId) {
            const data = await getRisks(user.organizationId);
            setRisks(data);
        }
        setLoading(false);
    }, [user?.organizationId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.organizationId) return;

        const result = await createRisk(user.organizationId, {
            title: formData.description || 'Untitled Risk',
            description: formData.description,
            likelihood: Number(formData.likelihood),
            impact: Number(formData.impact),
            owner: formData.ownerId || user.id
        });

        if (result.success) {
            showToast('success', 'Risk added successfully');
            setIsModalOpen(false);
            setFormData({ description: '', likelihood: 1, impact: 1, ownerId: '' });
            fetchData();
        } else {
            showToast('error', 'Failed to add risk', result.error);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100]">
                    <div role="dialog" aria-modal="true" className="bg-white p-8 rounded-2xl w-[500px] shadow-2xl border border-slate-100 animate-scale-in">
                        <h3 className="font-bold text-xl mb-6 text-slate-900">Add New Risk</h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="risk-description">Risk Description *</label>
                                <textarea
                                    id="risk-description"
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none min-h-[100px]"
                                    placeholder="Describe the risk..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="risk-likelihood">Likelihood (1-5)</label>
                                    <input
                                        id="risk-likelihood"
                                        type="number"
                                        min="1"
                                        max="5"
                                        className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                        value={formData.likelihood}
                                        onChange={e => setFormData({ ...formData, likelihood: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="risk-impact">Impact (1-5)</label>
                                    <input
                                        id="risk-impact"
                                        type="number"
                                        min="1"
                                        max="5"
                                        className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                        value={formData.impact}
                                        onChange={e => setFormData({ ...formData, impact: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="bg-slate-50 p-3 rounded-lg text-sm text-slate-600">
                                <span className="font-medium">Risk Score:</span> {formData.likelihood * formData.impact} -{' '}
                                <span className={getRiskLevel(formData.likelihood * formData.impact).label === 'CRITICAL' ? 'text-red-600 font-bold' : ''}>
                                    {getRiskLevel(formData.likelihood * formData.impact).label}
                                </span>
                            </div>

                            <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                                <button
                                    type="button"
                                    onClick={() => setIsModalOpen(false)}
                                    className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                                >
                                    Add Risk
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">Risk Register</h1>
                        <p className="text-gray-500 mt-1">Identify, assess, and mitigate organizational risks.</p>
                    </div>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${viewMode === 'list' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <span className="flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" /><line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" /></svg>
                                List
                            </span>
                        </button>
                        <button
                            onClick={() => setViewMode('heatmap')}
                            className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${viewMode === 'heatmap' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <span className="flex items-center gap-2">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><line x1="3" x2="21" y1="9" y2="9" /><line x1="9" x2="9" y1="21" y2="9" /></svg>
                                Heatmap
                            </span>
                        </button>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                        Add Risk
                    </button>
                </div>
            </div>

            {viewMode === 'heatmap' ? (
                <div className="bg-white rounded-xl border border-slate-100 p-8 shadow-sm overflow-x-auto">
                    <RiskHeatmap risks={risks} />
                </div>
            ) : (
                <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Risk ID</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Description</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Likelihood</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Impact</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Risk Score</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Mitigating Controls</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Owner</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {risks.map((risk) => {
                                const score = risk.likelihood * risk.impact;
                                const level = getRiskLevel(score);

                                return (
                                    <tr key={risk.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                            {risk.riskId}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-gray-900 max-w-sm">{risk.description}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {risk.likelihood}/5
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {risk.impact}/5
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2 py-1 inline-flex text-xs leading-5 font-bold rounded-full border ${level.color}`}>
                                                {score} - {level.label}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1">
                                                {risk.controls?.length > 0 ? (
                                                    risk.controls.map((c: any) => (
                                                        <span key={c.controlId} className="px-2 py-0.5 rounded text-xs font-mono bg-indigo-50 text-indigo-700 border border-indigo-100">
                                                            {c.controlId}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-xs text-red-500 italic">No controls linked</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {risk.owner?.fullName || 'Unassigned'}
                                        </td>
                                    </tr>
                                );
                            })}
                            {risks.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
                                        No risks found. Add a risk to get started.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
