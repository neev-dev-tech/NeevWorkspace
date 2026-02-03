'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/components/ui/toast';
import { getAudits, createAudit, updateAudit } from '@/actions/audits';

type AuditStatus = 'PLANNING' | 'FIELDWORK' | 'REVIEW' | 'COMPLETED' | 'CANCELLED';
type ExecutionType = 'MANUAL' | 'AUTOMATED' | 'HYBRID';

interface Audit {
    id: string;
    title: string;
    type: string;
    status: AuditStatus;
    startDate: string;
    endDate?: string;
    executionType?: ExecutionType;
    framework?: string;
    description?: string;
    findings?: number;
    controls?: number;
    progress?: number;
}

const FRAMEWORKS = [
    { id: 'soc2', name: 'SOC 2' },
    { id: 'iso27001', name: 'ISO 27001' },
    { id: 'gdpr', name: 'GDPR' },
    { id: 'hipaa', name: 'HIPAA' },
    { id: 'pci-dss', name: 'PCI DSS' },
    { id: 'nist', name: 'NIST CSF' },
    { id: 'custom', name: 'Custom Framework' },
];

const STATUSES: { value: AuditStatus; label: string; color: string }[] = [
    { value: 'PLANNING', label: 'Planning', color: 'bg-slate-100 text-slate-600' },
    { value: 'FIELDWORK', label: 'Fieldwork', color: 'bg-blue-100 text-blue-700' },
    { value: 'REVIEW', label: 'Review', color: 'bg-amber-100 text-amber-700' },
    { value: 'COMPLETED', label: 'Completed', color: 'bg-emerald-100 text-emerald-700' },
    { value: 'CANCELLED', label: 'Cancelled', color: 'bg-red-100 text-red-700' },
];

export default function InternalAuditsPage() {
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();
    const [audits, setAudits] = useState<Audit[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedAudit, setSelectedAudit] = useState<Audit | null>(null);

    // Form State
    const [title, setTitle] = useState('');
    const [auditType, setAuditType] = useState('INTERNAL_READINESS');
    const [startDate, setStartDate] = useState('');
    const [executionType, setExecutionType] = useState<ExecutionType>('MANUAL');
    const [framework, setFramework] = useState('soc2');
    const [description, setDescription] = useState('');

    const fetchData = async () => {
        if (user?.organizationId) {
            try {
                const data = await getAudits(user.organizationId);
                const internalAudits = data.filter((a: any) =>
                    a.type === 'INTERNAL_READINESS' || a.type === 'SURVEILLANCE'
                );
                setAudits(internalAudits as unknown as Audit[]);
            } catch (error) {
                console.error('Failed to fetch audits:', error);
            }
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.organizationId) return;

        try {
            const res = await createAudit(user.organizationId, {
                title,
                type: auditType,
                status: 'PLANNING',
                startDate: new Date(startDate),
                executionType,
                framework,
                description,
            } as any);

            if (res.success) {
                setIsModalOpen(false);
                resetForm();
                fetchData();
                showToast('success', 'Audit created successfully');
            } else {
                showToast('error', 'Failed to create audit');
            }
        } catch (error) {
            showToast('error', 'An error occurred');
        }
    };

    const resetForm = () => {
        setTitle('');
        setAuditType('INTERNAL_READINESS');
        setStartDate('');
        setExecutionType('MANUAL');
        setFramework('soc2');
        setDescription('');
    };

    const handleStatusChange = async (auditId: string, newStatus: AuditStatus) => {
        try {
            const res = await updateAudit(auditId, { status: newStatus });
            if (res.success) {
                setAudits(prev => prev.map(a =>
                    a.id === auditId ? { ...a, status: newStatus } : a
                ));
                if (selectedAudit?.id === auditId) {
                    setSelectedAudit(prev => prev ? { ...prev, status: newStatus } : null);
                }
                showToast('success', `Audit status updated to ${newStatus}`);
            }
        } catch (error) {
            showToast('error', 'Failed to update status');
        }
    };

    const handleOpenAudit = (audit: Audit) => {
        setSelectedAudit(audit);
        setIsViewModalOpen(true);
    };

    const getStatusBadge = (status: string) => {
        const statusConfig = STATUSES.find(s => s.value === status);
        return statusConfig?.color || 'bg-slate-100 text-slate-600';
    };

    const getFrameworkName = (frameworkId?: string) => {
        const fw = FRAMEWORKS.find(f => f.id === frameworkId);
        return fw?.name || frameworkId || 'Not specified';
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Create Audit Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-2xl w-[520px] shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
                        <h3 className="font-bold text-xl mb-6 text-slate-900">New Internal Audit</h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Audit Title *</label>
                                <input
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                    placeholder="e.g. Q1 Internal Readiness Check"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    required
                                />
                            </div>

                            {/* Framework Selection */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Framework *</label>
                                <select
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    value={framework}
                                    onChange={e => setFramework(e.target.value)}
                                >
                                    {FRAMEWORKS.map(fw => (
                                        <option key={fw.id} value={fw.id}>{fw.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Audit Type</label>
                                <select
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    value={auditType}
                                    onChange={e => setAuditType(e.target.value)}
                                >
                                    <option value="INTERNAL_READINESS">Internal Readiness</option>
                                    <option value="SURVEILLANCE">Surveillance Audit</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Execution Type</label>
                                <div className="flex gap-3">
                                    {(['MANUAL', 'AUTOMATED', 'HYBRID'] as const).map((type) => (
                                        <button
                                            key={type}
                                            type="button"
                                            onClick={() => setExecutionType(type)}
                                            className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium border transition-all ${executionType === type
                                                ? 'bg-indigo-600 text-white border-indigo-600'
                                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                                }`}
                                        >
                                            {type.charAt(0) + type.slice(1).toLowerCase()}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date *</label>
                                <input
                                    type="date"
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    value={startDate}
                                    onChange={e => setStartDate(e.target.value)}
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description (optional)</label>
                                <textarea
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    placeholder="Brief description of the audit scope..."
                                    rows={3}
                                    value={description}
                                    onChange={e => setDescription(e.target.value)}
                                />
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
                                    Create Audit
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Audit Modal */}
            {isViewModalOpen && selectedAudit && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-slate-50 flex justify-between items-center sticky top-0">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">{selectedAudit.title}</h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {getFrameworkName(selectedAudit.framework)} • {selectedAudit.type?.replace('_', ' ')}
                                </p>
                            </div>
                            <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Status Change */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-3">Change Status</label>
                                <div className="flex flex-wrap gap-2">
                                    {STATUSES.map(status => (
                                        <button
                                            key={status.value}
                                            onClick={() => handleStatusChange(selectedAudit.id, status.value)}
                                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${selectedAudit.status === status.value
                                                ? `${status.color} ring-2 ring-offset-2 ring-indigo-500`
                                                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                        >
                                            {status.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Audit Details */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-medium text-slate-500 uppercase">Start Date</p>
                                    <p className="text-sm text-slate-900 mt-1">{new Date(selectedAudit.startDate).toLocaleDateString()}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-medium text-slate-500 uppercase">End Date</p>
                                    <p className="text-sm text-slate-900 mt-1">{selectedAudit.endDate ? new Date(selectedAudit.endDate).toLocaleDateString() : 'Ongoing'}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-medium text-slate-500 uppercase">Framework</p>
                                    <p className="text-sm text-slate-900 mt-1">{getFrameworkName(selectedAudit.framework)}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-medium text-slate-500 uppercase">Execution Type</p>
                                    <p className="text-sm text-slate-900 mt-1">{selectedAudit.executionType || 'Manual'}</p>
                                </div>
                            </div>

                            {/* Progress (mock) */}
                            <div className="p-4 bg-slate-50 rounded-lg">
                                <div className="flex justify-between items-center mb-2">
                                    <p className="text-sm font-medium text-slate-700">Audit Progress</p>
                                    <span className="text-sm font-bold text-indigo-600">{selectedAudit.status === 'COMPLETED' ? 100 : selectedAudit.status === 'FIELDWORK' ? 50 : selectedAudit.status === 'REVIEW' ? 80 : 10}%</span>
                                </div>
                                <div className="w-full bg-slate-200 rounded-full h-2">
                                    <div
                                        className="bg-indigo-600 h-2 rounded-full transition-all"
                                        style={{ width: `${selectedAudit.status === 'COMPLETED' ? 100 : selectedAudit.status === 'FIELDWORK' ? 50 : selectedAudit.status === 'REVIEW' ? 80 : 10}%` }}
                                    ></div>
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-3 gap-4">
                                <div className="text-center p-4 bg-blue-50 rounded-lg">
                                    <p className="text-2xl font-bold text-blue-600">{selectedAudit.controls || 24}</p>
                                    <p className="text-xs text-slate-600 mt-1">Controls Tested</p>
                                </div>
                                <div className="text-center p-4 bg-amber-50 rounded-lg">
                                    <p className="text-2xl font-bold text-amber-600">{selectedAudit.findings || 3}</p>
                                    <p className="text-xs text-slate-600 mt-1">Findings</p>
                                </div>
                                <div className="text-center p-4 bg-emerald-50 rounded-lg">
                                    <p className="text-2xl font-bold text-emerald-600">87%</p>
                                    <p className="text-xs text-slate-600 mt-1">Compliance Score</p>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-between sticky bottom-0">
                            <button
                                className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                                Delete Audit
                            </button>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setIsViewModalOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    Close
                                </button>
                                <button
                                    onClick={() => router.push(`/audits/internal/${selectedAudit.id}`)}
                                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                                >
                                    View Full Details
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Internal Audits</h1>
                    <p className="text-slate-500 mt-1">Manage internal readiness and surveillance audits</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                    New Audit
                </button>
            </div>

            {/* Audit Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {audits.map((a) => (
                    <div key={a.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                                <h3 className="text-base font-bold text-slate-900 leading-tight">{a.title}</h3>
                                <p className="text-xs text-slate-400 mt-1">
                                    {new Date(a.startDate).toLocaleDateString()} - {a.endDate ? new Date(a.endDate).toLocaleDateString() : 'Ongoing'}
                                </p>
                            </div>
                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusBadge(a.status)}`}>
                                {a.status}
                            </span>
                        </div>

                        {/* Framework Badge */}
                        {a.framework && (
                            <div className="mb-3">
                                <span className="text-xs font-medium px-2 py-1 bg-indigo-100 text-indigo-700 rounded">
                                    {getFrameworkName(a.framework)}
                                </span>
                            </div>
                        )}

                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                            <div className="flex gap-2">
                                <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-1 bg-slate-50 text-slate-500 rounded">{a.type?.replace('_', ' ')}</span>
                                <span className="text-[10px] font-medium uppercase tracking-wider px-2 py-1 bg-violet-50 text-violet-600 rounded">{a.executionType || 'Manual'}</span>
                            </div>
                            <button
                                onClick={() => handleOpenAudit(a)}
                                className="text-indigo-600 text-xs font-medium hover:underline flex items-center gap-1"
                            >
                                Open
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
                            </button>
                        </div>
                    </div>
                ))}
                {audits.length === 0 && (
                    <div className="col-span-3 p-16 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 text-slate-300"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" /></svg>
                        <p className="text-sm font-medium">No internal audits found</p>
                        <p className="text-xs mt-1">Create your first internal audit to get started</p>
                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            Create Audit
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
