'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getControlDetails } from '@/actions/control-details';
import { updateControlStatus, addComment } from '@/actions/workflow';
import { uploadEvidenceFile } from '@/actions/evidence';
import { getStatusColor, formatStatusLabel } from '@/lib/utils';
import Link from 'next/link';

interface User {
    fullName: string;
    email: string;
}

interface Evidence {
    id: string;
    title: string;
    createdAt: string;
    uploadedBy: User;
}

interface Asset {
    id: string;
    name: string;
    type: string;
}

interface AssetMapping {
    id: string;
    asset: Asset;
}

interface AutomationCheck {
    id: string;
    checkName: string;
    result: 'PASS' | 'FAIL';
    apiEndpoint?: string;
    lastCheckedAt?: string;
}

interface Policy {
    id: string;
    name: string;
    version: string;
    status: string;
}

interface PolicyMapping {
    id: string;
    policy: Policy;
}

interface Risk {
    id: string;
    title: string;
    riskScore: number;
    impact: string;
    likelihood: string;
}

interface RiskMapping {
    id: string;
    risk: Risk;
}

interface ReviewComment {
    id: string;
    comment: string;
    createdAt: string;
    user: User;
    decision?: string;
}

interface Control {
    id: string;
    controlCode: string;
    title: string;
    description: string;
    status: string;
    automationLevel: string;
    frequency?: string;
    owner?: User;
    updatedAt: string;
    evidence?: Evidence[];
    assets?: AssetMapping[];
    automationChecks?: AutomationCheck[];
    policies?: PolicyMapping[];
    risks?: RiskMapping[];
    reviewComments?: ReviewComment[];
}

export default function ControlDetailPage() {
    const { id } = useParams() as { id: string };
    const router = useRouter();
    const { user } = useAuth();
    const [control, setControl] = useState<Control | null>(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');

    // Workflow State
    const [isStatusModalOpen, setStatusModalOpen] = useState(false);
    const [isUploadModalOpen, setUploadModalOpen] = useState(false);
    const [commentText, setCommentText] = useState('');
    const [statusComment, setStatusComment] = useState('');
    const refreshData = async () => {
        if (user?.organizationId && id) {
            const data = await getControlDetails(id, user.organizationId);
            setControl(data as unknown as Control);
        }
    };

    useEffect(() => {
        async function fetchData() {
            if (user?.organizationId && id) {
                const data = await getControlDetails(id, user.organizationId);
                setControl(data as unknown as Control);
            }
            setLoading(false);
        }
        fetchData();
    }, [id, user]);

    const handleStatusUpdate = async (newStatus: string) => {
        if (!user || !control) return;
        const res = await updateControlStatus(control.id, newStatus, user.id, user.role, statusComment);
        if (res.success) {
            setStatusModalOpen(false);
            setStatusComment('');
            await refreshData();
        }
    };

    const handlePostComment = async () => {
        if (!user || !control || !commentText.trim()) return;
        const res = await addComment(control.id, user.id, commentText);
        if (res.success) {
            setCommentText('');
            await refreshData();
        }
    };

    const handleUploadEvidence = async (e: React.FormEvent) => {
        e.preventDefault();
        const mockFile = {
            name: 'Evidence_Screenshot.png',
            size: 1024 * 1024 * 2.5, // 2.5MB
            url: 'https://placehold.co/600x400.png',
            hash: 'sha256-mock-hash-12345'
        };

        if (!user || !control) return;
        const res = await uploadEvidenceFile(user.organizationId, control.id, mockFile, { id: user.id, email: user.email });
        if (res.success) {
            setUploadModalOpen(false);
            await refreshData();
        } else {
            alert('Upload failed');
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );

    if (!control) return (
        <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
            <h2 className="text-xl font-bold text-slate-900">Control Not Found</h2>
            <button onClick={() => router.back()} className="mt-4 btn btn-primary">Go Back</button>
        </div>
    );

    const tabs = [
        { id: 'overview', label: 'Overview', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
        { id: 'assets', label: 'Assets', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
        { id: 'evidence', label: 'Evidence', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
        { id: 'tests', label: 'Tests', icon: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4' },
        { id: 'policy', label: 'Policy', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5s3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
        { id: 'risks', label: 'Risks', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' },
    ];

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Breadcrumbs & Header Actions */}
            <div className="flex justify-between items-center">
                <nav className="flex items-center gap-2 text-sm text-slate-500">
                    <Link href="/controls" className="hover:text-indigo-600 transition-colors">Controls</Link>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6" /></svg>
                    <span className="font-bold text-slate-900">{control.controlCode}</span>
                </nav>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        History
                    </button>
                    <button onClick={() => setStatusModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
                        Update Status
                    </button>
                </div>
            </div>

            {/* Control Header */}
            <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <span className="text-[10px] font-black bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full border border-indigo-100 uppercase tracking-widest">
                            {control.controlCode}
                        </span>
                        <span className={`px-2.5 py-1 text-[10px] font-black rounded-full border shadow-sm ${getStatusColor(control.status)} uppercase tracking-widest`}>
                            {formatStatusLabel(control.status)}
                        </span>
                    </div>
                    <h1 className="text-2xl font-black text-slate-900 leading-tight">{control.title}</h1>
                    <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-slate-600">
                                {control.owner?.fullName?.charAt(0) || '?'}
                            </div>
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-tight">{control.owner?.fullName || 'Unassigned'}</span>
                        </div>
                        <div className="w-1 h-1 rounded-full bg-slate-300"></div>
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-tight">Updated {new Date(control.updatedAt).toLocaleDateString()}</span>
                    </div>
                </div>

                <div className="flex items-center gap-8 px-8 py-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <div className="text-center">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Automation</p>
                        <p className="text-sm font-black text-slate-700 uppercase">{control.automationLevel}</p>
                    </div>
                    <div className="w-px h-8 bg-slate-200"></div>
                    <div className="text-center">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Frequency</p>
                        <p className="text-sm font-black text-slate-700 uppercase">{control.frequency || 'N/A'}</p>
                    </div>
                </div>
            </div>

            {/* Sub-Navigation Tabs */}
            <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
                {tabs.map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all ${activeTab === tab.id
                            ? 'bg-white text-indigo-600 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d={tab.icon} />
                        </svg>
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Tab Content */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-6">
                    {activeTab === 'overview' && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Execution Guidance</h3>
                            <div className="prose prose-slate max-w-none">
                                <p className="text-slate-600 leading-relaxed font-medium">{control.description}</p>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-10 p-6 bg-slate-50 rounded-2xl border border-slate-100">
                                <div>
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Target Audience</h4>
                                    <ul className="space-y-2">
                                        <li className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                            Information Security Team
                                        </li>
                                        <li className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                            IT Operations
                                        </li>
                                    </ul>
                                </div>
                                <div>
                                    <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Implementation Status</h4>
                                    <div className="flex items-center gap-3">
                                        <div className="flex-1 h-2 bg-slate-200 rounded-full overflow-hidden">
                                            <div className="h-full bg-emerald-500 w-3/4 rounded-full"></div>
                                        </div>
                                        <span className="text-xs font-black text-emerald-600">75%</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeTab === 'assets' && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Linked Infrastructure Assets</h3>
                                <button className="text-xs font-black text-indigo-600 uppercase hover:underline">Manage Assets</button>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {control.assets && control.assets.length > 0 ? control.assets.map((mapping) => (
                                    <div key={mapping.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01" /></svg>
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{mapping.asset.name}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{mapping.asset.type}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-6">
                                            <div className="text-right">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Criticality</p>
                                                <span className="text-[10px] font-black text-rose-600 uppercase tracking-widest">High</span>
                                            </div>
                                            <div className="px-2.5 py-1 rounded bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase tracking-widest border border-emerald-100">
                                                Compliant
                                            </div>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="p-12 text-center">
                                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No assets linked to this control</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'evidence' && (
                        <div className="space-y-4">
                            <div className="flex justify-between items-center px-2">
                                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Audit Evidence Repository</h3>
                                <button onClick={() => setUploadModalOpen(true)} className="btn btn-sm btn-primary">+ Add Evidence</button>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {control.evidence && control.evidence.length > 0 ? control.evidence.map((file) => (
                                    <div key={file.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all group">
                                        <div className="flex items-start justify-between mb-4">
                                            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 font-bold">PDF</div>
                                            <div className="flex gap-2">
                                                <span className="px-2 py-0.5 rounded bg-slate-100 text-[10px] font-black text-slate-500 uppercase tracking-widest">Immutable</span>
                                            </div>
                                        </div>
                                        <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight line-clamp-1">{file.title}</h4>
                                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Verified {new Date(file.createdAt).toLocaleDateString()}</p>
                                        <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-50">
                                            <div className="flex items-center gap-2">
                                                <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[8px] font-bold">{file.uploadedBy.fullName.charAt(0)}</div>
                                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">{file.uploadedBy.fullName}</span>
                                            </div>
                                            <button className="text-[10px] font-black text-indigo-600 uppercase tracking-widest group-hover:underline">Download</button>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="col-span-full p-12 text-center bg-white rounded-2xl border border-dashed border-slate-200">
                                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No evidence files found</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'tests' && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <div>
                                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Automated Verification Checks</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Signals: {control.automationChecks?.length || 0}</p>
                                </div>
                                <button className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-800 transition-colors shadow-lg shadow-slate-200">Run All Checks</button>
                            </div>
                            <div className="divide-y divide-slate-100">
                                {control.automationChecks && control.automationChecks.length > 0 ? control.automationChecks.map((check) => (
                                    <div key={check.id} className="p-6 flex items-center justify-between hover:bg-slate-50/20 transition-colors">
                                        <div className="flex items-center gap-5">
                                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center border ${check.result === 'PASS' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'
                                                }`}>
                                                {check.result === 'PASS' ? (
                                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                                ) : (
                                                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                                )}
                                            </div>
                                            <div>
                                                <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{check.checkName}</h4>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">API Endpoint: {check.apiEndpoint || 'N/A'}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Last Run</p>
                                            <p className="text-xs font-black text-slate-700 uppercase tracking-tight">{check.lastCheckedAt ? new Date(check.lastCheckedAt).toLocaleTimeString() : 'Never'}</p>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="p-12 text-center">
                                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No automated checks configured</p>
                                        <button className="mt-4 text-xs font-black text-indigo-600 uppercase hover:underline">+ Link Integration</button>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'policy' && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Governing Policies</h3>
                            <div className="space-y-4">
                                {control.policies && control.policies.length > 0 ? control.policies.map((mapping) => (
                                    <div key={mapping.id} className="p-5 rounded-2xl border border-indigo-100 bg-indigo-50/30 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-100">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-indigo-900 uppercase tracking-tight">{mapping.policy.name}</p>
                                                <p className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mt-0.5">V{mapping.policy.version} • Status: {mapping.policy.status}</p>
                                            </div>
                                        </div>
                                        <button className="text-xs font-black text-indigo-600 uppercase tracking-widest hover:underline">View Document</button>
                                    </div>
                                )) : (
                                    <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No policy mapped to this control</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {activeTab === 'risks' && (
                        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Associated Risks</h3>
                            <div className="space-y-4">
                                {control.risks && control.risks.length > 0 ? control.risks.map((mapping) => (
                                    <div key={mapping.id} className="p-5 rounded-2xl border border-slate-200 bg-white flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-3 h-10 rounded-full ${mapping.risk.riskScore > 15 ? 'bg-rose-500' : 'bg-amber-500'}`}></div>
                                            <div>
                                                <p className="text-sm font-black text-slate-900 uppercase tracking-tight">{mapping.risk.title}</p>
                                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Score: {mapping.risk.riskScore} • Impact: {mapping.risk.impact} • Likelihood: {mapping.risk.likelihood}</p>
                                            </div>
                                        </div>
                                        <div className="px-3 py-1 rounded bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest">Mitigating</div>
                                    </div>
                                )) : (
                                    <div className="p-12 text-center bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                                        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">No risks associated with this control</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Sidebar - Discussion */}
                <div className="lg:col-span-4 space-y-6">
                    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[700px]">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest">Audit Discussion</h3>
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                        </div>
                        <div className="flex-1 overflow-y-auto p-6 space-y-6">
                            {control.reviewComments?.map((comment) => (
                                <div key={comment.id} className="group">
                                    <div className="flex items-center gap-3 mb-2">
                                        <div className="w-6 h-6 rounded-full bg-slate-900 text-white flex items-center justify-center text-[10px] font-black">{comment.user.fullName.charAt(0)}</div>
                                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-widest">{comment.user.fullName}</span>
                                        <span className="text-[8px] font-bold text-slate-300 uppercase tracking-widest ml-auto">{new Date(comment.createdAt).toLocaleTimeString()}</span>
                                    </div>
                                    <div className="bg-slate-50 p-4 rounded-2xl rounded-tl-none border border-slate-100">
                                        <p className="text-xs font-bold text-slate-600 leading-relaxed">{comment.comment}</p>
                                        {comment.decision && (
                                            <div className="mt-3 flex items-center gap-1.5">
                                                <div className="w-1.5 h-1.5 rounded-full bg-indigo-500"></div>
                                                <span className="text-[8px] font-black text-indigo-600 uppercase tracking-widest">Decision: {comment.decision}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                            {control.reviewComments?.length === 0 && (
                                <div className="text-center py-20">
                                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">Start a new thread</p>
                                </div>
                            )}
                        </div>
                        <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                            <div className="relative">
                                <textarea
                                    className="w-full text-xs font-bold bg-white border border-slate-200 rounded-2xl p-4 pr-12 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300 transition-all resize-none shadow-sm"
                                    rows={3}
                                    placeholder="Type your audit note..."
                                    value={commentText}
                                    onChange={(e) => setCommentText(e.target.value)}
                                ></textarea>
                                <button
                                    title="Post Comment"
                                    onClick={handlePostComment}
                                    disabled={!commentText.trim()}
                                    className="absolute bottom-4 right-4 text-indigo-600 hover:text-indigo-800 transition-colors disabled:text-slate-300"
                                >
                                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6"><path d="M3.478 2.405a.75.75 0 00-.926.94l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.405z" /></svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Upload Modal */}
            {isUploadModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-sm border border-slate-200">
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-4">Upload Evidence</h3>
                        <form onSubmit={handleUploadEvidence}>
                            <div className="border-2 border-dashed border-slate-100 rounded-2xl p-8 text-center mb-6 bg-slate-50">
                                <svg className="w-10 h-10 text-slate-300 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Drag and drop or click to upload</p>
                            </div>
                            <div className="flex flex-col gap-2">
                                <button type="submit" className="w-full py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 shadow-lg shadow-indigo-100">Upload Mock File</button>
                                <button type="button" onClick={() => setUploadModalOpen(false)} className="w-full py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600">Cancel</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Status Modal */}
            {isStatusModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-sm border border-slate-200">
                        <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Update Workflow</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-6 border-b border-slate-100 pb-4">Current: {formatStatusLabel(control.status)}</p>

                        <div className="space-y-2">
                            {(['DRAFT', 'IMPLEMENTED', 'COMPLIANT', 'NON_COMPLIANT', 'EXCEPTION'] as const).map(s => (
                                <button
                                    key={s}
                                    onClick={() => handleStatusUpdate(s)}
                                    className="w-full text-left px-5 py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all hover:bg-slate-900 hover:text-white border border-slate-100 hover:border-slate-900 group flex justify-between items-center"
                                >
                                    {formatStatusLabel(s)}
                                    <svg className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
                                </button>
                            ))}
                        </div>

                        <button onClick={() => setStatusModalOpen(false)} className="mt-6 w-full py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-slate-600 transition-colors">Cancel Request</button>
                    </div>
                </div>
            )}
        </div>
    );
}
