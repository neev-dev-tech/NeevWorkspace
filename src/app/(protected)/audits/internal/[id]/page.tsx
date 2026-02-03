'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/components/ui/toast';
import { getAudit, updateAudit, deleteAudit } from '@/actions/audits';

type ControlStatus = 'PASSED' | 'FAILED' | 'NOT_TESTED' | 'NOT_APPLICABLE';
type FindingSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';

interface AuditControl {
    id: string;
    controlId: string;
    controlName: string;
    controlDescription: string;
    status: ControlStatus;
    testedBy?: string;
    testedAt?: string;
    notes?: string;
    evidence?: string[];
}

interface AuditFinding {
    id: string;
    title: string;
    description: string;
    severity: FindingSeverity;
    status: 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'ACCEPTED';
    controlId?: string;
    controlName?: string;
    recommendedAction: string;
    dueDate?: string;
    assignee?: string;
    createdAt: string;
}

// Mock data for demonstration
const mockControls: AuditControl[] = [
    { id: '1', controlId: 'CC1.1', controlName: 'Control Environment', controlDescription: 'The entity demonstrates commitment to integrity and ethical values.', status: 'PASSED', testedBy: 'John Doe', testedAt: '2026-01-05' },
    { id: '2', controlId: 'CC1.2', controlName: 'Board Independence', controlDescription: 'The board of directors demonstrates independence from management.', status: 'PASSED', testedBy: 'John Doe', testedAt: '2026-01-05' },
    { id: '3', controlId: 'CC2.1', controlName: 'Information Quality', controlDescription: 'The entity obtains or generates relevant, quality information.', status: 'PASSED', testedBy: 'Jane Smith', testedAt: '2026-01-06' },
    { id: '4', controlId: 'CC2.2', controlName: 'Internal Communication', controlDescription: 'The entity internally communicates information necessary for functioning.', status: 'FAILED', testedBy: 'Jane Smith', testedAt: '2026-01-06', notes: 'Communication policy not updated in last 2 years' },
    { id: '5', controlId: 'CC3.1', controlName: 'Risk Assessment', controlDescription: 'The entity specifies objectives with sufficient clarity.', status: 'PASSED', testedBy: 'John Doe', testedAt: '2026-01-07' },
    { id: '6', controlId: 'CC3.2', controlName: 'Fraud Risk', controlDescription: 'The entity considers the potential for fraud.', status: 'NOT_TESTED', testedBy: '', testedAt: '' },
    { id: '7', controlId: 'CC4.1', controlName: 'Control Activities', controlDescription: 'The entity selects and develops control activities.', status: 'PASSED', testedBy: 'Jane Smith', testedAt: '2026-01-07' },
    { id: '8', controlId: 'CC5.1', controlName: 'Information Security', controlDescription: 'The entity selects and develops activities for information security.', status: 'FAILED', testedBy: 'John Doe', testedAt: '2026-01-08', notes: 'MFA not enforced for all users' },
    { id: '9', controlId: 'CC5.2', controlName: 'Logical Access', controlDescription: 'The entity restricts logical access to systems and data.', status: 'PASSED', testedBy: 'Jane Smith', testedAt: '2026-01-08' },
    { id: '10', controlId: 'CC6.1', controlName: 'Change Management', controlDescription: 'The entity authorizes, designs, develops or acquires and implements changes.', status: 'NOT_APPLICABLE', notes: 'N/A for this audit scope' },
];

const mockFindings: AuditFinding[] = [
    {
        id: '1',
        title: 'Communication Policy Not Updated',
        description: 'The internal communication policy has not been updated in the last 2 years, which may lead to outdated procedures and miscommunication.',
        severity: 'MEDIUM',
        status: 'OPEN',
        controlId: 'CC2.2',
        controlName: 'Internal Communication',
        recommendedAction: 'Review and update the communication policy to reflect current organizational structure and communication tools.',
        dueDate: '2026-02-15',
        assignee: 'HR Manager',
        createdAt: '2026-01-06'
    },
    {
        id: '2',
        title: 'MFA Not Enforced for All Users',
        description: 'Multi-factor authentication is not enforced for all user accounts, particularly for contractors and temporary staff.',
        severity: 'HIGH',
        status: 'IN_PROGRESS',
        controlId: 'CC5.1',
        controlName: 'Information Security',
        recommendedAction: 'Implement mandatory MFA for all user accounts, including contractors. Update access policy accordingly.',
        dueDate: '2026-01-31',
        assignee: 'IT Security Lead',
        createdAt: '2026-01-08'
    },
    {
        id: '3',
        title: 'Access Review Documentation Incomplete',
        description: 'Quarterly access reviews are performed but documentation is incomplete for Q3 2025.',
        severity: 'LOW',
        status: 'RESOLVED',
        controlId: 'CC5.2',
        controlName: 'Logical Access',
        recommendedAction: 'Complete documentation for Q3 2025 access review and ensure future reviews are fully documented.',
        dueDate: '2026-01-20',
        assignee: 'IT Admin',
        createdAt: '2026-01-08'
    },
];

export default function AuditDetailPage() {
    const params = useParams();
    const router = useRouter();
    const { user } = useAuth();
    const { showToast } = useToast();

    const [audit, setAudit] = useState<any>(null);
    const [controls, setControls] = useState<AuditControl[]>(mockControls);
    const [findings, setFindings] = useState<AuditFinding[]>(mockFindings);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState<'overview' | 'controls' | 'findings'>('overview');
    const [isAddFindingOpen, setIsAddFindingOpen] = useState(false);

    // New Finding Form
    const [newFinding, setNewFinding] = useState({
        title: '',
        description: '',
        severity: 'MEDIUM' as FindingSeverity,
        controlId: '',
        recommendedAction: '',
        dueDate: '',
        assignee: '',
    });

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

    // Calculate compliance score
    const calculateComplianceScore = () => {
        const testedControls = controls.filter(c => c.status !== 'NOT_TESTED' && c.status !== 'NOT_APPLICABLE');
        if (testedControls.length === 0) return 0;
        const passedControls = testedControls.filter(c => c.status === 'PASSED').length;
        return Math.round((passedControls / testedControls.length) * 100);
    };

    const handleUpdateControlStatus = (controlId: string, status: ControlStatus) => {
        setControls(prev => prev.map(c =>
            c.id === controlId ? { ...c, status, testedAt: new Date().toISOString().split('T')[0], testedBy: user?.email || 'Current User' } : c
        ));
        showToast('success', 'Control status updated');
    };

    const handleAddFinding = () => {
        if (!newFinding.title || !newFinding.description) {
            showToast('error', 'Please fill in required fields');
            return;
        }

        const finding: AuditFinding = {
            id: Date.now().toString(),
            ...newFinding,
            status: 'OPEN',
            controlName: controls.find(c => c.controlId === newFinding.controlId)?.controlName,
            createdAt: new Date().toISOString().split('T')[0],
        };

        setFindings(prev => [finding, ...prev]);
        setIsAddFindingOpen(false);
        setNewFinding({
            title: '',
            description: '',
            severity: 'MEDIUM',
            controlId: '',
            recommendedAction: '',
            dueDate: '',
            assignee: '',
        });
        showToast('success', 'Finding added');
    };

    const handleUpdateFindingStatus = (findingId: string, status: AuditFinding['status']) => {
        setFindings(prev => prev.map(f =>
            f.id === findingId ? { ...f, status } : f
        ));
        showToast('success', 'Finding status updated');
    };

    const getSeverityColor = (severity: FindingSeverity) => {
        switch (severity) {
            case 'CRITICAL': return 'bg-red-600 text-white';
            case 'HIGH': return 'bg-red-100 text-red-700';
            case 'MEDIUM': return 'bg-amber-100 text-amber-700';
            case 'LOW': return 'bg-blue-100 text-blue-700';
            case 'INFO': return 'bg-slate-100 text-slate-600';
        }
    };

    const getControlStatusColor = (status: ControlStatus) => {
        switch (status) {
            case 'PASSED': return 'bg-emerald-100 text-emerald-700';
            case 'FAILED': return 'bg-red-100 text-red-700';
            case 'NOT_TESTED': return 'bg-slate-100 text-slate-500';
            case 'NOT_APPLICABLE': return 'bg-slate-50 text-slate-400';
        }
    };

    const getFindingStatusColor = (status: AuditFinding['status']) => {
        switch (status) {
            case 'OPEN': return 'bg-red-100 text-red-700';
            case 'IN_PROGRESS': return 'bg-amber-100 text-amber-700';
            case 'RESOLVED': return 'bg-emerald-100 text-emerald-700';
            case 'ACCEPTED': return 'bg-blue-100 text-blue-700';
        }
    };

    const complianceScore = calculateComplianceScore();
    const testedCount = controls.filter(c => c.status !== 'NOT_TESTED' && c.status !== 'NOT_APPLICABLE').length;
    const passedCount = controls.filter(c => c.status === 'PASSED').length;
    const failedCount = controls.filter(c => c.status === 'FAILED').length;
    const openFindings = findings.filter(f => f.status === 'OPEN' || f.status === 'IN_PROGRESS').length;

    const handleExportReport = () => {
        if (!audit) return;

        // 1. Audit Summary
        let csvContent = `Audit Report: ${audit.title}\n`;
        csvContent += `Type,${audit.type}\n`;
        csvContent += `Status,${audit.status}\n`;
        csvContent += `Score,${complianceScore}%\n`;
        csvContent += `Date,${new Date().toLocaleDateString()}\n\n`;

        // 2. Findings Section
        csvContent += `FINDINGS SUMMARY\n`;
        csvContent += `Total Findings,${findings.length}\n`;
        csvContent += `Open Findings,${openFindings}\n\n`;

        csvContent += `ID,Title,Severity,Status,Control,Assignee,Due Date\n`;
        findings.forEach(f => {
            csvContent += `"${f.id}","${f.title}","${f.severity}","${f.status}","${f.controlId || ''}","${f.assignee || ''}","${f.dueDate || ''}"\n`;
        });
        csvContent += `\n`;

        // 3. Controls Section
        csvContent += `CONTROLS SUMMARY\n`;
        csvContent += `Total Controls,${controls.length}\n`;
        csvContent += `Passed,${passedCount}\n`;
        csvContent += `Failed,${failedCount}\n\n`;

        csvContent += `Control ID,Name,Status,Tested By,Tested At\n`;
        controls.forEach(c => {
            csvContent += `"${c.controlId}","${c.controlName}","${c.status}","${c.testedBy || ''}","${c.testedAt || ''}"\n`;
        });

        // Download File
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        if (link.download !== undefined) {
            const url = URL.createObjectURL(blob);
            link.setAttribute('href', url);
            link.setAttribute('download', `${audit.title.replace(/\s+/g, '_')}_Report.csv`);
            link.style.visibility = 'hidden';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        }
        showToast('success', 'Report exported successfully');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Add Finding Modal */}
            {isAddFindingOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-2xl w-[560px] shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
                        <h3 className="font-bold text-lg mb-5 text-slate-900">Add Finding</h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Title *</label>
                                <input
                                    type="text"
                                    value={newFinding.title}
                                    onChange={(e) => setNewFinding({ ...newFinding, title: e.target.value })}
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="e.g., MFA Not Enforced"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description *</label>
                                <textarea
                                    value={newFinding.description}
                                    onChange={(e) => setNewFinding({ ...newFinding, description: e.target.value })}
                                    rows={3}
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    placeholder="Describe the finding in detail..."
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Severity</label>
                                    <select
                                        value={newFinding.severity}
                                        onChange={(e) => setNewFinding({ ...newFinding, severity: e.target.value as FindingSeverity })}
                                        className="w-full border border-slate-200 p-3 rounded-lg text-sm"
                                    >
                                        <option value="CRITICAL">Critical</option>
                                        <option value="HIGH">High</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="LOW">Low</option>
                                        <option value="INFO">Info</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Related Control</label>
                                    <select
                                        value={newFinding.controlId}
                                        onChange={(e) => setNewFinding({ ...newFinding, controlId: e.target.value })}
                                        className="w-full border border-slate-200 p-3 rounded-lg text-sm"
                                    >
                                        <option value="">Select a control...</option>
                                        {controls.map(c => (
                                            <option key={c.id} value={c.controlId}>{c.controlId} - {c.controlName}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Recommended Action</label>
                                <textarea
                                    value={newFinding.recommendedAction}
                                    onChange={(e) => setNewFinding({ ...newFinding, recommendedAction: e.target.value })}
                                    rows={2}
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm"
                                    placeholder="What should be done to remediate this finding?"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Due Date</label>
                                    <input
                                        type="date"
                                        value={newFinding.dueDate}
                                        onChange={(e) => setNewFinding({ ...newFinding, dueDate: e.target.value })}
                                        className="w-full border border-slate-200 p-3 rounded-lg text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Assignee</label>
                                    <input
                                        type="text"
                                        value={newFinding.assignee}
                                        onChange={(e) => setNewFinding({ ...newFinding, assignee: e.target.value })}
                                        className="w-full border border-slate-200 p-3 rounded-lg text-sm"
                                        placeholder="e.g., IT Security Lead"
                                    />
                                </div>
                            </div>
                        </div>
                        <div className="flex gap-3 justify-end mt-6 pt-4 border-t border-slate-100">
                            <button onClick={() => setIsAddFindingOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg">
                                Cancel
                            </button>
                            <button onClick={handleAddFinding} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg">
                                Add Finding
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => router.push('/audits/internal')}
                        className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
                    </button>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{audit?.title || 'Audit Details'}</h1>
                        <p className="text-slate-500 mt-1">{audit?.type?.replace('_', ' ')} • Started {audit?.startDate ? new Date(audit.startDate).toLocaleDateString() : 'N/A'}</p>
                    </div>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleExportReport}
                        className="px-4 py-2 text-sm font-medium text-slate-600 border border-slate-200 rounded-lg hover:bg-slate-50"
                    >
                        Export Report
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Compliance Score</p>
                            <p className="text-3xl font-bold text-emerald-600 mt-1">{complianceScore}%</p>
                        </div>
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${complianceScore >= 80 ? 'bg-emerald-100' : complianceScore >= 60 ? 'bg-amber-100' : 'bg-red-100'}`}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={complianceScore >= 80 ? 'text-emerald-600' : complianceScore >= 60 ? 'text-amber-600' : 'text-red-600'}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                        </div>
                    </div>
                    <p className="text-xs text-slate-400 mt-2">Based on {testedCount} tested controls</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Controls Tested</p>
                    <p className="text-3xl font-bold text-blue-600 mt-1">{testedCount}<span className="text-lg text-slate-400">/{controls.length}</span></p>
                    <p className="text-xs text-slate-400 mt-2">{passedCount} passed, {failedCount} failed</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Open Findings</p>
                    <p className="text-3xl font-bold text-amber-600 mt-1">{openFindings}</p>
                    <p className="text-xs text-slate-400 mt-2">{findings.filter(f => f.status === 'RESOLVED').length} resolved</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Status</p>
                    <p className="text-lg font-bold text-slate-900 mt-1">{audit?.status || 'PLANNING'}</p>
                    <p className="text-xs text-slate-400 mt-2">{audit?.executionType || 'Manual'} execution</p>
                </div>
            </div>

            {/* Compliance Score Explanation */}
            <div className="bg-gradient-to-r from-indigo-50 to-slate-50 p-4 rounded-xl border border-indigo-100">
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-indigo-100 rounded-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
                    </div>
                    <div>
                        <h4 className="text-sm font-semibold text-slate-900">How Compliance Score is Calculated</h4>
                        <p className="text-xs text-slate-600 mt-1">
                            Compliance Score = (Passed Controls / Total Tested Controls) × 100%.
                            Currently: ({passedCount} / {testedCount}) × 100 = <strong>{complianceScore}%</strong>.
                            Controls marked as "Not Tested" or "Not Applicable" are excluded from the calculation.
                        </p>
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-200">
                <div className="flex gap-6">
                    {(['overview', 'controls', 'findings'] as const).map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-3 px-1 text-sm font-medium border-b-2 transition-colors ${activeTab === tab
                                ? 'text-indigo-600 border-indigo-600'
                                : 'text-slate-500 border-transparent hover:text-slate-700'
                                }`}
                        >
                            {tab === 'overview' && 'Overview'}
                            {tab === 'controls' && `Controls (${controls.length})`}
                            {tab === 'findings' && `Findings (${findings.length})`}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tab Content */}
            {activeTab === 'overview' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Controls Summary */}
                    <div className="bg-white p-6 rounded-xl border border-slate-100">
                        <h3 className="text-lg font-bold text-slate-900 mb-4">Controls Summary</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg">
                                <span className="text-sm font-medium text-emerald-700">Passed</span>
                                <span className="text-lg font-bold text-emerald-700">{passedCount}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                                <span className="text-sm font-medium text-red-700">Failed</span>
                                <span className="text-lg font-bold text-red-700">{failedCount}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                <span className="text-sm font-medium text-slate-600">Not Tested</span>
                                <span className="text-lg font-bold text-slate-600">{controls.filter(c => c.status === 'NOT_TESTED').length}</span>
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                                <span className="text-sm font-medium text-slate-400">Not Applicable</span>
                                <span className="text-lg font-bold text-slate-400">{controls.filter(c => c.status === 'NOT_APPLICABLE').length}</span>
                            </div>
                        </div>
                        <button onClick={() => setActiveTab('controls')} className="mt-4 text-indigo-600 text-sm font-medium hover:underline">
                            View all controls →
                        </button>
                    </div>

                    {/* Recent Findings */}
                    <div className="bg-white p-6 rounded-xl border border-slate-100">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold text-slate-900">Recent Findings</h3>
                            <button onClick={() => setIsAddFindingOpen(true)} className="text-sm font-medium text-indigo-600 hover:underline">
                                + Add Finding
                            </button>
                        </div>
                        <div className="space-y-3">
                            {findings.slice(0, 3).map(finding => (
                                <div key={finding.id} className="p-3 bg-slate-50 rounded-lg">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <p className="text-sm font-medium text-slate-900">{finding.title}</p>
                                            <p className="text-xs text-slate-500 mt-1">{finding.controlId} • {finding.assignee || 'Unassigned'}</p>
                                        </div>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getSeverityColor(finding.severity)}`}>
                                            {finding.severity}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <button onClick={() => setActiveTab('findings')} className="mt-4 text-indigo-600 text-sm font-medium hover:underline">
                            View all findings →
                        </button>
                    </div>
                </div>
            )}

            {activeTab === 'controls' && (
                <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-100">
                            <tr>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Control ID</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Name</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Tested By</th>
                                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Date</th>
                                <th className="text-right px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {controls.map(control => (
                                <tr key={control.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 text-sm font-mono text-indigo-600">{control.controlId}</td>
                                    <td className="px-6 py-4">
                                        <p className="text-sm font-medium text-slate-900">{control.controlName}</p>
                                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{control.controlDescription}</p>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getControlStatusColor(control.status)}`}>
                                            {control.status.replace('_', ' ')}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600">{control.testedBy || '-'}</td>
                                    <td className="px-6 py-4 text-sm text-slate-500">{control.testedAt || '-'}</td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-1">
                                            <button
                                                onClick={() => handleUpdateControlStatus(control.id, 'PASSED')}
                                                className={`p-1.5 rounded ${control.status === 'PASSED' ? 'bg-emerald-100' : 'hover:bg-emerald-50'}`}
                                                title="Mark as Passed"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600"><path d="M20 6 9 17l-5-5" /></svg>
                                            </button>
                                            <button
                                                onClick={() => handleUpdateControlStatus(control.id, 'FAILED')}
                                                className={`p-1.5 rounded ${control.status === 'FAILED' ? 'bg-red-100' : 'hover:bg-red-50'}`}
                                                title="Mark as Failed"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-red-600"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {activeTab === 'findings' && (
                <div className="space-y-4">
                    <div className="flex justify-between items-center">
                        <h3 className="text-lg font-bold text-slate-900">Audit Findings</h3>
                        <button
                            onClick={() => setIsAddFindingOpen(true)}
                            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
                            Add Finding
                        </button>
                    </div>

                    <div className="space-y-4">
                        {findings.map(finding => (
                            <div key={finding.id} className="bg-white p-5 rounded-xl border border-slate-100 hover:shadow-md transition-all">
                                <div className="flex items-start justify-between mb-3">
                                    <div className="flex items-start gap-3">
                                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getSeverityColor(finding.severity)}`}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
                                        </div>
                                        <div>
                                            <h4 className="text-base font-semibold text-slate-900">{finding.title}</h4>
                                            <p className="text-xs text-slate-500 mt-0.5">
                                                {finding.controlId && `${finding.controlId} - ${finding.controlName}`} • Found on {finding.createdAt}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getSeverityColor(finding.severity)}`}>
                                            {finding.severity}
                                        </span>
                                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${getFindingStatusColor(finding.status)}`}>
                                            {finding.status.replace('_', ' ')}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-sm text-slate-600 mb-4">{finding.description}</p>
                                <div className="p-3 bg-slate-50 rounded-lg mb-4">
                                    <p className="text-xs font-medium text-slate-700 mb-1">Recommended Action:</p>
                                    <p className="text-sm text-slate-600">{finding.recommendedAction}</p>
                                </div>
                                <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                                    <div className="flex items-center gap-4 text-xs text-slate-500">
                                        <span>Assignee: <strong className="text-slate-700">{finding.assignee || 'Unassigned'}</strong></span>
                                        {finding.dueDate && <span>Due: <strong className="text-slate-700">{finding.dueDate}</strong></span>}
                                    </div>
                                    <div className="flex gap-1">
                                        {finding.status !== 'RESOLVED' && (
                                            <button
                                                onClick={() => handleUpdateFindingStatus(finding.id, 'RESOLVED')}
                                                className="px-3 py-1.5 text-xs font-medium text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-lg"
                                            >
                                                Mark Resolved
                                            </button>
                                        )}
                                        {finding.status === 'OPEN' && (
                                            <button
                                                onClick={() => handleUpdateFindingStatus(finding.id, 'IN_PROGRESS')}
                                                className="px-3 py-1.5 text-xs font-medium text-amber-600 bg-amber-50 hover:bg-amber-100 rounded-lg"
                                            >
                                                In Progress
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
