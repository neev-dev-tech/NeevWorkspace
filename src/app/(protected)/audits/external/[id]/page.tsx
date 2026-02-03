'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { getAudit } from '@/actions/audits';
import { useToast } from '@/components/ui/toast';

interface EvidenceRequest {
    id: string;
    title: string;
    description: string;
    status: 'PENDING' | 'SUBMITTED' | 'ACCEPTED' | 'REJECTED';
    dueDate: string;
    assignee?: string;
    files?: string[];
}

interface Message {
    id: string;
    sender: string;
    role: 'AUDITOR' | 'USER';
    content: string;
    timestamp: string;
}

const mockEvidenceRequests: EvidenceRequest[] = [
    { id: '1', title: 'Organizational Chart', description: 'Current org chart signed by HR', status: 'ACCEPTED', dueDate: '2026-01-15' },
    { id: '2', title: 'Access Control Policy', description: 'Latest version of access control policy', status: 'SUBMITTED', dueDate: '2026-01-20' },
    { id: '3', title: 'Penetration Test Report', description: 'Most recent pentest report from Q4 2025', status: 'PENDING', dueDate: '2026-01-25', assignee: 'Security Lead' },
    { id: '4', title: 'Employee Handbook', description: 'Signed employee handbook acknowledgment', status: 'REJECTED', dueDate: '2026-01-10', assignee: 'HR Manager' },
    { id: '5', title: 'Cloud Configuration Review', description: 'AWS Security Hub findings report', status: 'PENDING', dueDate: '2026-02-01', assignee: 'DevOps Lead' },
];

const mockMessages: Message[] = [
    { id: '1', sender: 'John Doe', role: 'AUDITOR', content: 'Please update the Employee Handbook acknowledgment to include the latest version from 2026.', timestamp: '2h ago' },
    { id: '2', sender: 'John Doe', role: 'AUDITOR', content: 'Accepted the Organization Chart. Looks good.', timestamp: '1d ago' },
];

export default function ExternalAuditDashboard() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();

    const [audit, setAudit] = useState<any>(null);
    const [evidenceRequests, setEvidenceRequests] = useState<EvidenceRequest[]>(mockEvidenceRequests);
    const [messages, setMessages] = useState<Message[]>(mockMessages);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);

    // Demo State for Role Switching
    const [isAuditorView, setIsAuditorView] = useState(false);

    // Modal State
    const [selectedRequest, setSelectedRequest] = useState<EvidenceRequest | null>(null);
    const [isMeetingConfigOpen, setIsMeetingConfigOpen] = useState(false);

    useEffect(() => {
        const fetchAudit = async () => {
            if (params.id) {
                const data = await getAudit(params.id as string);
                setAudit(data);
            }
            setLoading(false);
        };
        fetchAudit();
    }, [params.id]);

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'ACCEPTED': return 'bg-emerald-100 text-emerald-700';
            case 'SUBMITTED': return 'bg-blue-100 text-blue-700';
            case 'PENDING': return 'bg-slate-100 text-slate-600';
            case 'REJECTED': return 'bg-red-100 text-red-700';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const handleFileUpload = () => {
        if (!selectedRequest) return;
        const updatedRequests = evidenceRequests.map(req =>
            req.id === selectedRequest.id
                ? { ...req, status: 'SUBMITTED' as const, files: [...(req.files || []), 'uploaded_evidence.pdf'] }
                : req
        );
        setEvidenceRequests(updatedRequests);
        setSelectedRequest(null);
        showToast('success', 'Evidence uploaded successfully');
    };

    const handleAuditorAction = (action: 'ACCEPT' | 'REJECT') => {
        if (!selectedRequest) return;
        const newStatus = action === 'ACCEPT' ? 'ACCEPTED' : 'REJECTED';
        const updatedRequests = evidenceRequests.map(req =>
            req.id === selectedRequest.id ? { ...req, status: newStatus as 'ACCEPTED' | 'REJECTED' } : req
        );
        setEvidenceRequests(updatedRequests);
        setSelectedRequest(null);
        showToast(action === 'ACCEPT' ? 'success' : 'error', `Evidence ${action === 'ACCEPT' ? 'accepted' : 'rejected'}`);

        // Auto-send message for rejection
        if (action === 'REJECT') {
            const msg: Message = {
                id: Date.now().toString(),
                sender: 'John Doe', // Mock Auditor Name
                role: 'AUDITOR',
                content: `Evidence for ${selectedRequest.title} was rejected. Please review requirements.`,
                timestamp: 'Just now',
            };
            setMessages([msg, ...messages]);
        }
    };

    const handleSubmitForReview = async () => {
        showToast('success', 'Audit submitted for review');
    };

    const handleSendMessage = () => {
        if (!newMessage.trim()) return;

        const msg: Message = {
            id: Date.now().toString(),
            sender: isAuditorView ? 'John Doe' : (user?.fullName || 'You'),
            role: isAuditorView ? 'AUDITOR' : 'USER',
            content: newMessage,
            timestamp: 'Just now',
        };

        setMessages([msg, ...messages]);
        setNewMessage('');
    };

    // Meeting Integration State
    const [integrations, setIntegrations] = useState({
        google: true, // Default connected
        outlook: false,
        zoom: false
    });
    const [authStep, setAuthStep] = useState<'IDLE' | 'AUTH_PROMPT' | 'AUTHORIZING'>('IDLE');
    const [targetIntegration, setTargetIntegration] = useState<'outlook' | 'zoom' | null>(null);

    const initConnection = (key: 'outlook' | 'zoom') => {
        if (integrations[key]) {
            // Disconnect immediately
            setIntegrations(prev => ({ ...prev, [key]: false }));
            showToast('success', `${key === 'outlook' ? 'Outlook' : 'Zoom'} disconnected successfully`);
            return;
        }
        setTargetIntegration(key);
        setAuthStep('AUTH_PROMPT');
    };

    const confirmAuth = () => {
        setAuthStep('AUTHORIZING');
        setTimeout(() => {
            if (targetIntegration) {
                setIntegrations(prev => ({ ...prev, [targetIntegration]: true }));
                showToast('success', `${targetIntegration === 'outlook' ? 'Outlook' : 'Zoom'} connected successfully`);
            }
            setAuthStep('IDLE');
            setTargetIntegration(null);
        }, 1500);
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto pb-20">
            {/* Role Switcher Removed as per user request */}

            {/* Evidence Modal */}
            {selectedRequest && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-2xl w-[500px] shadow-2xl border border-slate-100">
                        <div className="flex justify-between items-start mb-2">
                            <h3 className="font-bold text-lg text-slate-900">{selectedRequest.title}</h3>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusColor(selectedRequest.status)}`}>{selectedRequest.status}</span>
                        </div>
                        <p className="text-sm text-slate-500 mb-6">{selectedRequest.description}</p>

                        {/* Content based on role */}
                        {!isAuditorView ? (
                            <div className="border-2 border-dashed border-slate-200 rounded-xl p-8 text-center bg-slate-50 mb-6 hover:bg-slate-100 transition-colors cursor-pointer" onClick={handleFileUpload}>
                                <div className="mx-auto w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mb-3">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                                </div>
                                <p className="text-sm font-medium text-slate-900">Click to upload evidence</p>
                                <p className="text-xs text-slate-500 mt-1">PDF, DOCX, XLSX up to 10MB</p>
                            </div>
                        ) : (
                            <div className="bg-slate-50 rounded-xl p-4 mb-6 border border-slate-100">
                                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">Submitted Files</h4>
                                {selectedRequest.status !== 'PENDING' ? (
                                    <div className="flex items-center justify-between p-3 bg-white border border-slate-200 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-500"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /></svg>
                                            <span className="text-sm font-medium text-slate-700">security_policy_v2.pdf</span>
                                        </div>
                                        <button className="text-xs text-indigo-600 hover:underline">Download</button>
                                    </div>
                                ) : (
                                    <p className="text-sm text-slate-400 italic">No files submitted yet.</p>
                                )}
                            </div>
                        )}

                        <div className="flex gap-3 justify-end">
                            <button
                                onClick={() => setSelectedRequest(null)}
                                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                            >
                                Cancel
                            </button>
                            {!isAuditorView ? (
                                <button
                                    onClick={handleFileUpload}
                                    className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                                >
                                    Upload & Submit
                                </button>
                            ) : (
                                <>
                                    <button
                                        onClick={() => handleAuditorAction('REJECT')}
                                        className="px-4 py-2 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 rounded-lg"
                                        disabled={selectedRequest.status === 'PENDING'}
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => handleAuditorAction('ACCEPT')}
                                        className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                                        disabled={selectedRequest.status === 'PENDING'}
                                    >
                                        Accept
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Meeting Config Modal */}
            {isMeetingConfigOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-2xl w-[440px] shadow-2xl border border-slate-100 relative">
                        {/* OAuth Simulation Overlay */}
                        {authStep !== 'IDLE' && (
                            <div className="absolute inset-0 bg-white rounded-2xl z-10 flex flex-col items-center justify-center p-8 animate-in fade-in zoom-in duration-200">
                                {authStep === 'AUTH_PROMPT' ? (
                                    <>
                                        <div className={`w-16 h-16 rounded-xl flex items-center justify-center mb-4 ${targetIntegration === 'outlook' ? 'bg-indigo-100 text-indigo-600' : 'bg-blue-500 text-white'}`}>
                                            {targetIntegration === 'outlook' ? (
                                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /><path d="M8 14h.01" /><path d="M12 14h.01" /><path d="M16 14h.01" /><path d="M8 18h.01" /><path d="M12 18h.01" /><path d="M16 18h.01" /></svg>
                                            ) : (
                                                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 6l7-4v12l-7-4" /><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2z" /></svg>
                                            )}
                                        </div>
                                        <h3 className="text-lg font-bold text-slate-900 mb-2">Connect {targetIntegration === 'outlook' ? 'Outlook' : 'Zoom'}</h3>
                                        <p className="text-center text-sm text-slate-500 mb-6">
                                            The application is requesting access to your calendar to sync meeting details.
                                        </p>
                                        <div className="flex gap-3 w-full">
                                            <button
                                                onClick={() => setAuthStep('IDLE')}
                                                className="flex-1 py-2.5 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={confirmAuth}
                                                className="flex-1 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                                            >
                                                Authorize Access
                                            </button>
                                        </div>
                                        <p className="text-[10px] text-slate-400 mt-4 flex items-center gap-1">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                                            Secure OAuth 2.0 Connection
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600 mb-4"></div>
                                        <p className="text-sm font-medium text-slate-900">Authenticating...</p>
                                    </>
                                )}
                            </div>
                        )}

                        <h3 className="font-bold text-lg mb-4 text-slate-900">Meeting Details Source</h3>
                        <p className="text-sm text-slate-600 mb-4">
                            In a production environment, meeting details are automatically synced using our calendar integrations.
                        </p>
                        <div className="space-y-3 mb-6">
                            <div className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 flex items-center justify-center bg-blue-100 text-blue-600 rounded">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" /></svg>
                                    </div>
                                    <span className="text-sm font-medium">Google Calendar</span>
                                </div>
                                <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded">Connected</span>
                            </div>

                            {/* Outlook */}
                            <div className={`flex items-center justify-between p-3 border border-slate-200 rounded-lg transition-all ${!integrations.outlook ? 'opacity-80' : ''}`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 flex items-center justify-center bg-indigo-100 text-indigo-600 rounded">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><path d="M16 2v4" /><path d="M8 2v4" /><path d="M3 10h18" /><path d="M8 14h.01" /><path d="M12 14h.01" /><path d="M16 14h.01" /><path d="M8 18h.01" /><path d="M12 18h.01" /><path d="M16 18h.01" /></svg>
                                    </div>
                                    <span className="text-sm font-medium">Outlook / Office 365</span>
                                </div>
                                <button
                                    onClick={() => initConnection('outlook')}
                                    disabled={authStep !== 'IDLE'}
                                    className={`text-xs font-bold px-3 py-1.5 rounded transition-colors ${integrations.outlook
                                        ? 'text-red-600 bg-red-50 hover:bg-red-100' // Show red disconnect when connected
                                        : 'text-indigo-600 hover:bg-indigo-50'
                                        }`}
                                >
                                    {integrations.outlook ? 'Disconnect' : 'Connect'}
                                </button>
                            </div>

                            {/* Zoom */}
                            <div className={`flex items-center justify-between p-3 border border-slate-200 rounded-lg transition-all ${!integrations.zoom ? 'opacity-80' : ''}`}>
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 flex items-center justify-center bg-blue-500 text-white rounded">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 6l7-4v12l-7-4" /><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2z" /></svg>
                                    </div>
                                    <span className="text-sm font-medium">Zoom Integration</span>
                                </div>
                                <button
                                    onClick={() => initConnection('zoom')}
                                    disabled={authStep !== 'IDLE'}
                                    className={`text-xs font-bold px-3 py-1.5 rounded transition-colors ${integrations.zoom
                                        ? 'text-red-600 bg-red-50 hover:bg-red-100'
                                        : 'text-indigo-600 hover:bg-indigo-50'
                                        }`}
                                >
                                    {integrations.zoom ? 'Disconnect' : 'Connect'}
                                </button>
                            </div>
                        </div>
                        <button onClick={() => setIsMeetingConfigOpen(false)} className="w-full py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700">
                            Close
                        </button>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <button
                        onClick={() => router.push('/audits/external')}
                        className="text-sm text-slate-500 hover:text-slate-800 flex items-center gap-1 mb-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                        Back to Audits
                    </button>
                    <h1 className="text-2xl font-bold text-slate-900">{audit?.title}</h1>
                    <p className="text-slate-500 mt-1">{audit?.auditorFirm ? `Auditor: ${audit.auditorFirm}` : 'External Audit'}</p>
                </div>
                <div className="flex gap-2">
                    {!isAuditorView ? (
                        <>
                            <button
                                onClick={() => setSelectedRequest(evidenceRequests.find(r => r.status === 'PENDING') || evidenceRequests[0])}
                                className="px-4 py-2 text-sm font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
                            >
                                Upload Evidence
                            </button>
                            <button
                                onClick={handleSubmitForReview}
                                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                            >
                                Submit for Review
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-700 rounded-lg border border-purple-100">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2.97 12.92A2 2 0 0 0 2 14.61 2 2 0 0 0 2 15v2a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2v-5a2 2 0 0 0-.58-1.54 2 2 0 0 0-1.52-.58H4.6a2 2 0 0 1-2.92-2.92c.6-1.2.6-2.5 0-3.6z" /><path d="M21.03 11.08A2 2 0 0 0 22 9.39 2 2 0 0 0 22 9V7a2 2 0 0 0-2-2h-5a2 2 0 0 0-2 2v5a2 2 0 0 0 .58 1.54 2 2 0 0 0 1.52.58h4.3a2 2 0 0 1 2.92 2.92c-.6 1.2-.6 2.5 0 3.6z" /><path d="M12 2v4" /><path d="M12 18v4" /><path d="M4.93 4.93 7.76 7.76" /><path d="M16.24 16.24l2.83 2.83" /></svg>
                            <span className="text-xs font-bold uppercase tracking-wider">Auditor Mode</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Overview Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-2">
                        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Evidence Requests</p>
                        <span className="text-xs font-bold text-slate-700">Total: {evidenceRequests.length}</span>
                    </div>
                    <div className="flex items-end gap-2">
                        <h2 className="text-3xl font-bold text-slate-900">{evidenceRequests.filter(e => e.status === 'ACCEPTED').length}</h2>
                        <span className="text-sm text-slate-400 mb-1">/ {evidenceRequests.length} accepted</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 overflow-hidden">
                        <div className="bg-emerald-500 h-full" style={{ width: `${(evidenceRequests.filter(e => e.status === 'ACCEPTED').length / evidenceRequests.length) * 100}%` }}></div>
                    </div>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Pending Submission</p>
                    <p className="text-3xl font-bold text-amber-600 mt-2">{evidenceRequests.filter(e => e.status === 'PENDING').length}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Rejected / Needs Action</p>
                    <p className="text-3xl font-bold text-red-600 mt-2">{evidenceRequests.filter(e => e.status === 'REJECTED').length}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Review Status</p>
                    <p className="text-lg font-bold text-slate-900 mt-2">{audit?.status || 'Planning'}</p>
                </div>
            </div>

            {/* Main Content Area */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Evidence Request List */}
                <div className="lg:col-span-2 space-y-4">
                    <h3 className="text-lg font-bold text-slate-900">Evidence Requests</h3>
                    <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Item</th>
                                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Due Date</th>
                                    <th className="text-right px-6 py-3 text-xs font-semibold text-slate-600 uppercase tracking-wider">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {evidenceRequests.map(item => (
                                    <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <p className="text-sm font-medium text-slate-900">{item.title}</p>
                                            <p className="text-xs text-slate-500 mt-0.5">{item.description}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(item.status)}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-600">
                                            {new Date(item.dueDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <button
                                                onClick={() => setSelectedRequest(item)}
                                                className={`text-xs font-medium ${isAuditorView ? (item.status === 'SUBMITTED' ? 'text-purple-600 font-bold' : 'text-slate-500') : 'text-indigo-600 hover:text-indigo-800'}`}
                                            >
                                                {isAuditorView ? (item.status === 'SUBMITTED' ? 'Review Submission' : 'View') : 'View'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Auditor Communication / Updates */}
                <div className="space-y-4">
                    <h3 className="text-lg font-bold text-slate-900">Auditor Updates</h3>
                    <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm space-y-6">
                        <div className="max-h-[300px] overflow-y-auto space-y-4 pr-1">
                            {messages.map(msg => (
                                <div key={msg.id} className="flex gap-4">
                                    <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${msg.role === 'AUDITOR' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                                        {msg.sender.charAt(0)}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <p className="text-sm font-bold text-slate-900">{msg.sender} {msg.role === 'AUDITOR' && '(Auditor)'}</p>
                                            <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                                        </div>
                                        <p className="text-sm text-slate-600 mt-1">{msg.content}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="pt-4 border-t border-slate-100">
                            <textarea
                                value={newMessage}
                                onChange={(e) => setNewMessage(e.target.value)}
                                className="w-full text-sm p-3 border border-slate-200 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
                                rows={2}
                                placeholder="Reply to auditor..."
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' && !e.shiftKey) {
                                        e.preventDefault();
                                        handleSendMessage();
                                    }
                                }}
                            ></textarea>
                            <button
                                onClick={handleSendMessage}
                                className="mt-2 w-full py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800"
                            >
                                Send Message
                            </button>
                        </div>
                    </div>

                    <div className="bg-indigo-50 p-5 rounded-xl border border-indigo-100 relative group">
                        <button
                            onClick={() => setIsMeetingConfigOpen(true)}
                            className="absolute top-3 right-3 p-1.5 bg-white text-slate-400 hover:text-indigo-600 rounded-lg shadow-sm opacity-0 group-hover:opacity-100 transition-all"
                            title="Configure Meeting Source"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
                        </button>
                        <h4 className="font-bold text-indigo-900 mb-2 text-sm">Next Scheduled Meeting</h4>
                        <div className="flex items-center gap-3 bg-white p-3 rounded-lg border border-indigo-100/50">
                            <div className="p-2 bg-indigo-100 text-indigo-600 rounded">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" /></svg>
                            </div>
                            <div>
                                <p className="text-sm font-bold text-slate-900">Weekly Sync</p>
                                <p className="text-xs text-slate-500">Jan 12, 10:00 AM EST via Zoom</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
