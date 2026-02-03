'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getAudits, createAudit } from '@/actions/audits';

const FRAMEWORKS = [
    { id: 'SOC 2 Type II', name: 'SOC 2 Type II' },
    { id: 'SOC 2 Type I', name: 'SOC 2 Type I' },
    { id: 'ISO 27001', name: 'ISO 27001' },
    { id: 'GDPR', name: 'GDPR' },
    { id: 'HIPAA', name: 'HIPAA' },
    { id: 'PCI DSS', name: 'PCI DSS' },
    { id: 'NIST CSF', name: 'NIST CSF' },
];

export default function ExternalAuditsPage() {
    const router = useRouter();
    const { user } = useAuth();
    const [audits, setAudits] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form State
    const [title, setTitle] = useState('');
    const [auditType, setAuditType] = useState('EXTERNAL_CERTIFICATION');
    const [framework, setFramework] = useState('SOC 2 Type II');
    const [startDate, setStartDate] = useState('');
    const [executionType, setExecutionType] = useState<'MANUAL' | 'AUTOMATED' | 'HYBRID'>('HYBRID');
    const [auditorFirm, setAuditorFirm] = useState('');

    const fetchData = async () => {
        if (user?.organizationId) {
            const data = await getAudits(user.organizationId);
            // Filter for external audits only
            const externalAudits = data.filter((a: any) => a.type === 'EXTERNAL_CERTIFICATION');
            setAudits(externalAudits);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.organizationId) return;

        const res = await createAudit(user.organizationId, {
            title,
            type: auditType,
            status: 'PLANNING',
            startDate: new Date(startDate),
            executionType,
            auditorFirm,
            // @ts-ignore - framework is not in the type definition but we'll save it
            framework
        });

        if (res.success) {
            setIsModalOpen(false);
            setTitle('');
            setAuditorFirm('');
            setExecutionType('HYBRID');
            fetchData();
        } else {
            alert('Failed to create audit');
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
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-8 rounded-2xl w-[480px] shadow-2xl border border-slate-100">
                        <h3 className="font-bold text-xl mb-6 text-slate-900">New External Audit</h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Audit Title</label>
                                <input
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                    placeholder="e.g. SOC 2 Type II 2026"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Auditor Firm</label>
                                <input
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all"
                                    placeholder="e.g. Deloitte, KPMG, Ernst & Young"
                                    value={auditorFirm}
                                    onChange={e => setAuditorFirm(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Certification Type</label>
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
                                <p className="text-xs text-slate-400 mt-2">
                                    {executionType === 'MANUAL' && 'All evidence collected and reviewed manually by auditors'}
                                    {executionType === 'AUTOMATED' && 'Evidence auto-collected via integrations, review automated'}
                                    {executionType === 'HYBRID' && 'Combination of automated collection with manual review checkpoints'}
                                </p>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Start Date</label>
                                <input
                                    type="date"
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    value={startDate}
                                    onChange={e => setStartDate(e.target.value)}
                                    required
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

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">External Audits</h1>
                    <p className="text-slate-500 mt-1">Manage certification audits with external auditors</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                    New Certification Audit
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Audits</p>
                    <p className="text-2xl font-bold text-slate-900 mt-1">{audits.length}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">In Progress</p>
                    <p className="text-2xl font-bold text-blue-600 mt-1">{audits.filter(a => a.status === 'FIELDWORK').length}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Completed</p>
                    <p className="text-2xl font-bold text-emerald-600 mt-1">{audits.filter(a => a.status === 'COMPLETED').length}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Planning</p>
                    <p className="text-2xl font-bold text-slate-600 mt-1">{audits.filter(a => a.status === 'PLANNING').length}</p>
                </div>
            </div>

            {/* Audit Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {audits.map((a) => (
                    <div key={a.id} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-md hover:border-slate-200 transition-all">
                        <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-purple-100 text-purple-700 rounded">External</span>
                                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${a.executionType === 'AUTOMATED' ? 'bg-emerald-100 text-emerald-700' :
                                        a.executionType === 'HYBRID' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-600'
                                        }`}>{a.executionType || 'Manual'}</span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900">{a.title}</h3>
                                {a.auditorFirm && <p className="text-sm text-slate-500 mt-1">Auditor: {a.auditorFirm}</p>}
                                <p className="text-xs text-slate-400 mt-2">
                                    {new Date(a.startDate).toLocaleDateString()} - {a.endDate ? new Date(a.endDate).toLocaleDateString() : 'Ongoing'}
                                </p>
                            </div>
                            <span className={`px-3 py-1.5 rounded-full text-xs font-bold ${a.status === 'PLANNING' ? 'bg-slate-100 text-slate-600' :
                                a.status === 'FIELDWORK' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'
                                }`}>
                                {a.status}
                            </span>
                        </div>
                        <div className="flex items-center justify-between pt-4 border-t border-slate-50">
                            <div className="flex -space-x-2">
                                <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold border-2 border-white">A</div>
                                <div className="w-7 h-7 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center text-xs font-bold border-2 border-white">B</div>
                            </div>
                            <button
                                onClick={() => router.push(`/audits/external/${a.id}`)}
                                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors"
                            >
                                View Dashboard
                            </button>
                        </div>
                    </div>
                ))}
                {audits.length === 0 && (
                    <div className="col-span-2 p-16 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                        <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 text-slate-300"><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M4 7V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1" /><path d="m5 11-3 3 3 3" /><path d="m9 17 3-3-3-3" /></svg>
                        <p className="text-sm font-medium">No external audits found</p>
                        <p className="text-xs mt-1">Schedule your first certification audit</p>
                    </div>
                )}
            </div>
        </div>
    );
}
