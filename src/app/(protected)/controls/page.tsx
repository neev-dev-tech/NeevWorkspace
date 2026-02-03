'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getControls, createControl } from '@/actions/controls';
import { useRouter } from 'next/navigation';
import { getStatusColor, formatStatusLabel } from '@/lib/utils';
import { useToast } from '@/components/ui/toast';

interface ComplianceCheck {
    id: string;
    status: 'PASS' | 'FAIL' | 'WARN';
    source: string;
    evidenceType: string;
    lastRunAt: string;
}

interface Policy {
    id: string;
    title: string;
    version: string;
}

interface Control {
    id: string;
    controlId: string;
    title: string;
    description: string;
    status: 'PENDING_EVIDENCE' | 'EVIDENCE_SUBMITTED' | 'INTERNAL_APPROVED' | 'EXTERNAL_ACCEPTED' | 'REJECTED';
    frameworkIds: string;
    ownerId: string;
    owner?: {
        fullName: string;
        email: string;
    };
    automationStatus?: 'AUTOMATED' | 'MANUAL';
    complianceScore?: number;
    complianceChecks?: ComplianceCheck[];
    policies?: Policy[];
    _count?: {
        evidence: number;
        risks: number;
    };
    createdAt: string;
    updatedAt: string;
}

export default function ControlsPage() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [controls, setControls] = useState<Control[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | 'pending' | 'compliant' | 'non_compliant'>('all');
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [importData, setImportData] = useState('');
    const [isImporting, setIsImporting] = useState(false);
    const [viewControl, setViewControl] = useState<Control | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        frameworks: 'SOC 2',
        ownerId: ''
    });

    const fetchData = useCallback(async () => {
        if (user?.organizationId) {
            const data = await getControls(user.organizationId);
            setControls(data as unknown as Control[]);
        }
        setLoading(false);
    }, [user?.organizationId]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.organizationId) return;

        const result = await createControl(user.organizationId, {
            title: formData.title,
            description: formData.description,
            frameworks: formData.frameworks,
            ownerId: formData.ownerId || user.id
        });

        if (result.success) {
            showToast('success', 'Control created successfully');
            setIsModalOpen(false);
            setFormData({ title: '', description: '', frameworks: 'SOC 2', ownerId: '' });
            fetchData();
        } else {
            showToast('error', 'Failed to create control', result.error);
        }
    };

    const handleImportSubmit = async () => {
        if (!user?.organizationId || !importData.trim()) return;

        setIsImporting(true);
        try {
            const lines = importData.trim().split('\n');
            let successCount = 0;

            for (const line of lines) {
                const parts = line.split(',').map(p => p.trim());
                if (parts.length >= 2) {
                    const [title, description, frameworks] = parts;
                    if (title && description) {
                        await createControl(user.organizationId, {
                            title,
                            description,
                            frameworks: frameworks || 'Internal'
                        });
                        successCount++;
                    }
                }
            }

            if (successCount > 0) {
                showToast('success', `Successfully imported ${successCount} controls`);
                setIsImportModalOpen(false);
                setImportData('');
                fetchData();
            } else {
                showToast('error', 'No valid controls found to import');
            }
        } catch {
            showToast('error', 'Failed to import controls');
        } finally {
            setIsImporting(false);
        }
    };

    const handleViewControl = (control: Control) => {
        router.push(`/controls/${control.id}`);
    };

    const filteredControls = controls.filter(c => {
        if (filter === 'all') return true;
        if (filter === 'pending') return c.status === 'PENDING_EVIDENCE' || c.status === 'EVIDENCE_SUBMITTED';
        if (filter === 'compliant') return c.status === 'INTERNAL_APPROVED' || c.status === 'EXTERNAL_ACCEPTED';
        if (filter === 'non_compliant') return c.status === 'REJECTED';
        return true;
    });

    const stats = {
        total: controls.length,
        compliant: controls.filter(c => c.status === 'INTERNAL_APPROVED' || c.status === 'EXTERNAL_ACCEPTED').length,
        pending: controls.filter(c => c.status === 'PENDING_EVIDENCE' || c.status === 'EVIDENCE_SUBMITTED').length,
        nonCompliant: controls.filter(c => c.status === 'REJECTED').length,
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Import Modal */}
            {isImportModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100]">
                    <div className="bg-white p-8 rounded-2xl w-[600px] shadow-2xl border border-slate-100 animate-scale-in">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-xl text-slate-900">Import Controls</h3>
                            <button
                                onClick={() => {
                                    const template = 'Title,Description,Frameworks\nAccess Control,Limit access to authorized users,SOC 2\nData Encryption,Encrypt data at rest,ISO 27001';
                                    const blob = new Blob([template], { type: 'text/csv' });
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = 'controls_template.csv';
                                    document.body.appendChild(a);
                                    a.click();
                                    document.body.removeChild(a);
                                    URL.revokeObjectURL(url);
                                }}
                                className="text-sm text-indigo-600 hover:text-indigo-700 font-medium flex items-center gap-1.5"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                                Download Template
                            </button>
                        </div>

                        <div className="mb-6">
                            <input
                                type="file"
                                accept=".csv"
                                className="hidden"
                                id="csv-upload-controls"
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onload = (event) => {
                                        setImportData(event.target?.result as string);
                                    };
                                    reader.readAsText(file);
                                }}
                            />
                            <label
                                htmlFor="csv-upload-controls"
                                className="cursor-pointer flex flex-col items-center justify-center w-full p-8 border-2 border-dashed border-slate-200 rounded-xl hover:border-indigo-500 hover:bg-slate-50 transition-all group"
                            >
                                <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3 group-hover:bg-indigo-100 transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400 group-hover:text-indigo-600"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                                </div>
                                <p className="text-sm font-medium text-slate-700">Click to upload CSV</p>
                                <p className="text-xs text-slate-400 mt-1">or drag and drop file here</p>
                            </label>
                        </div>

                        <div className="relative mb-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-slate-200"></div>
                            </div>
                            <div className="relative flex justify-center text-xs uppercase">
                                <span className="bg-white px-2 text-slate-400">Or paste data</span>
                            </div>
                        </div>

                        <textarea
                            className="w-full h-32 border border-slate-200 p-3 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none mb-6"
                            placeholder="Access Control, Limit access to authorized users, SOC 2&#10;Data Encryption, Encrypt data at rest and in transit, ISO 27001"
                            value={importData}
                            onChange={(e) => setImportData(e.target.value)}
                        />

                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setIsImportModalOpen(false)}
                                className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleImportSubmit}
                                disabled={isImporting || !importData.trim()}
                                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm disabled:opacity-50"
                            >
                                {isImporting ? 'Importing...' : 'Import Controls'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Control Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 flex items-center justify-center z-[100]">
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm overlay" onClick={() => setIsModalOpen(false)}></div>
                    <div role="dialog" aria-modal="true" className="relative bg-white p-8 rounded-2xl w-[550px] shadow-2xl border border-slate-100 animate-scale-in" onClick={e => e.stopPropagation()}>
                        <h3 className="font-bold text-xl mb-6 text-slate-900">Add New Control</h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Control Title *</label>
                                <input
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    placeholder="e.g. Access Control Policy"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description *</label>
                                <textarea
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none min-h-[100px]"
                                    placeholder="Describe the control requirements..."
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Frameworks</label>
                                <select
                                    aria-label="Select Framework"
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    value={formData.frameworks}
                                    onChange={e => setFormData({ ...formData, frameworks: e.target.value })}
                                >
                                    <option value="SOC 2">SOC 2</option>
                                    <option value="ISO 27001">ISO 27001</option>
                                    <option value="PCI DSS">PCI DSS</option>
                                    <option value="HIPAA">HIPAA</option>
                                    <option value="GDPR">GDPR</option>
                                    <option value="NIST CSF">NIST CSF</option>
                                    <option value="Internal">Internal</option>
                                </select>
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
                                    Create Control
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Control Modal */}
            {viewControl && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden animate-scale-in">
                        {/* Header */}
                        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-slate-50 flex justify-between items-start">
                            <div>
                                <div className="flex items-center gap-3">
                                    <span className="text-sm font-mono font-bold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded">{viewControl.controlId}</span>
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusColor(viewControl.status)}`}>
                                        {formatStatusLabel(viewControl.status)}
                                    </span>
                                </div>
                                <h2 className="text-xl font-bold text-slate-900 mt-2">{viewControl.title}</h2>
                            </div>
                            <button
                                onClick={() => setViewControl(null)}
                                aria-label="Close Modal"
                                className="text-slate-400 hover:text-slate-600 transition-colors p-1"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        {/* Content */}
                        <div className="p-6 space-y-6">
                            {/* Description */}
                            <div>
                                <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Description</h4>
                                <p className="text-sm text-slate-700 leading-relaxed">{viewControl.description || 'No description provided.'}</p>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Owner</h4>
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-bold text-indigo-600">
                                            {viewControl.owner?.fullName?.charAt(0) || '?'}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">{viewControl.owner?.fullName || 'Unassigned'}</p>
                                            <p className="text-xs text-slate-500">{viewControl.owner?.email || '-'}</p>
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Frameworks</h4>
                                    <div className="flex flex-wrap gap-1.5">
                                        {viewControl.frameworkIds?.split(',').map((fw: string) => (
                                            <span key={fw} className="text-xs font-medium px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">
                                                {fw.trim()}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Evidence & Risks */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14,2 14,8 20,8" /><path d="m9 15 2 2 4-4" /></svg>
                                        </div>
                                        <div>
                                            <p className="text-2xl font-bold text-slate-900">{viewControl._count?.evidence || 0}</p>
                                            <p className="text-xs text-slate-500">Evidence Files</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-amber-600"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
                                        </div>
                                        <div>
                                            <p className="text-2xl font-bold text-slate-900">{viewControl._count?.risks || 0}</p>
                                            <p className="text-xs text-slate-500">Linked Risks</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Automation & Compliance */}
                            {/* Only show if automation data exists or if it's an automated control */}
                            {(viewControl.automationStatus === 'AUTOMATED' || (viewControl.complianceChecks && viewControl.complianceChecks.length > 0)) && (
                                <div className="bg-slate-50 rounded-xl p-5 border border-slate-100 space-y-4">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Compliance Automation</h4>
                                        <span className={`text-[10px] font-bold px-2 py-1 rounded-full border ${viewControl.automationStatus === 'AUTOMATED' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-slate-100 text-slate-600 border-slate-200'}`}>
                                            {viewControl.automationStatus || 'MANUAL'}
                                        </span>
                                    </div>

                                    {/* Score */}
                                    <div>
                                        <div className="flex justify-between text-sm mb-1.5">
                                            <span className="font-medium text-slate-700">Compliance Score</span>
                                            <span className="font-bold text-slate-900">{viewControl.complianceScore || 0}%</span>
                                        </div>
                                        <progress
                                            className={`w-full h-2 rounded-full appearance-none [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-bar]:bg-slate-200 [&::-moz-progress-bar]:rounded-full
                                                [&::-webkit-progress-value]:transition-all [&::-webkit-progress-value]:duration-500
                                                ${(viewControl.complianceScore ?? 0) === 0 ? '[&::-webkit-progress-value]:bg-slate-300' : ''}
                                                ${(viewControl.complianceScore ?? 0) >= 100 ? '[&::-webkit-progress-value]:bg-emerald-500' : ''}
                                                ${(viewControl.complianceScore ?? 0) >= 50 && (viewControl.complianceScore ?? 0) < 100 ? '[&::-webkit-progress-value]:bg-amber-500' : ''}
                                                ${(viewControl.complianceScore ?? 0) > 0 && (viewControl.complianceScore ?? 0) < 50 ? '[&::-webkit-progress-value]:bg-red-500' : ''}`}
                                            value={viewControl.complianceScore || 0}
                                            max="100"
                                        />
                                    </div>

                                    {/* Checks */}
                                    {viewControl.complianceChecks && viewControl.complianceChecks.length > 0 && (
                                        <div className="space-y-2 pt-2">
                                            {viewControl.complianceChecks.map((check) => (
                                                <div key={check.id} className="flex items-center justify-between bg-white p-3 rounded-lg border border-slate-200 text-sm">
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-2 h-2 rounded-full ${check.status === 'PASS' ? 'bg-emerald-500' : check.status === 'FAIL' ? 'bg-red-500' : 'bg-amber-500'}`}></div>
                                                        <div>
                                                            <p className="font-medium text-slate-900">{check.source}</p>
                                                            <p className="text-xs text-slate-500">{check.evidenceType}</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <span className={`text-xs font-bold ${check.status === 'PASS' ? 'text-emerald-600' : check.status === 'FAIL' ? 'text-red-600' : 'text-amber-600'}`}>
                                                            {check.status}
                                                        </span>
                                                        <p className="text-[10px] text-slate-400 mt-0.5">
                                                            {check.lastRunAt ? new Date(check.lastRunAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Never'}
                                                        </p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Linked Policies */}
                            {viewControl.policies && viewControl.policies.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Linked Policies</h4>
                                    <div className="space-y-2">
                                        {viewControl.policies.map((policy) => (
                                            <div key={policy.id} className="flex items-center justify-between bg-indigo-50/50 p-3 rounded-lg border border-indigo-100">
                                                <div className="flex items-center gap-3">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14,2 14,8 20,8" /><line x1="16" x2="8" y1="13" y2="13" /><line x1="16" x2="8" y1="17" y2="17" /><line x1="10" x2="8" y1="9" y2="9" /></svg>
                                                    <span className="text-sm font-medium text-indigo-900">{policy.title}</span>
                                                </div>
                                                <span className="text-xs text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-100">v{policy.version}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Timestamps */}
                            <div className="pt-4 border-t border-slate-100">
                                <div className="flex items-center gap-6 text-xs text-slate-500">
                                    <div className="flex items-center gap-1.5">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12,6 12,12 16,14" /></svg>
                                        Created: {new Date(viewControl.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3" /><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" /></svg>
                                        Updated: {new Date(viewControl.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Footer Actions */}
                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-between items-center">
                            <button className="text-sm text-red-600 hover:text-red-700 font-medium flex items-center gap-1.5">
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                Delete
                            </button>
                            <div className="flex gap-3">
                                <button
                                    onClick={() => setViewControl(null)}
                                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    Close
                                </button>
                                <button className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center gap-1.5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" /></svg>
                                    Edit Control
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Controls</h1>
                    <p className="text-slate-500 mt-1">Manage compliance controls across all frameworks</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setIsImportModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                        Import
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                        Add Control
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Controls</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Compliant</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.compliant}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">In Progress</p>
                    <p className="text-3xl font-bold text-blue-600 mt-1">{stats.pending}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Non-Compliant</p>
                    <p className="text-3xl font-bold text-red-600 mt-1">{stats.nonCompliant}</p>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2">
                {(['all', 'compliant', 'pending', 'non_compliant'] as const).map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                            }`}
                    >
                        {f === 'non_compliant' ? 'Non-Compliant' : f.charAt(0).toUpperCase() + f.slice(1)}
                    </button>
                ))}
            </div>

            {/* Controls Table */}
            <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Control ID</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Title</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Frameworks</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Owner</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Evidence</th>
                            <th className="text-right px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filteredControls.map((control) => (
                            <tr key={control.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4 text-sm font-medium text-slate-900">{control.controlId}</td>
                                <td className="px-6 py-4">
                                    <p
                                        className="text-sm font-medium text-slate-900 group-hover:text-indigo-600 cursor-pointer"
                                        onClick={() => handleViewControl(control)}
                                    >
                                        {control.title}
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5 truncate max-w-xs">{control.description}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-1">
                                        {control.frameworkIds?.split(',').slice(0, 2).map((fw: string) => (
                                            <span key={fw} className="text-[10px] font-medium px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded">{fw.trim()}</span>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                                            {control.owner?.fullName?.charAt(0) || '?'}
                                        </div>
                                        <span className="text-sm text-slate-600">{control.owner?.fullName || 'Unassigned'}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusColor(control.status)}`}>
                                        {formatStatusLabel(control.status)}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-500">{control._count?.evidence || 0} files</td>
                                <td className="px-6 py-4 text-right">
                                    <button
                                        onClick={() => handleViewControl(control)}
                                        className="text-indigo-600 text-xs font-medium hover:underline"
                                    >
                                        View
                                    </button>
                                </td>
                            </tr>
                        ))}
                        {filteredControls.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-6 py-16 text-center text-slate-400">
                                    No controls found matching the filter.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
