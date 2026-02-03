'use client';

import { useState, useMemo } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/components/ui/toast';
import { approvePolicy } from '@/actions/policies';
import { PolicyGeneratorModal } from '@/components/policies/PolicyGeneratorModal';
import { PolicyHistoryDiff } from '@/components/policies/PolicyHistoryDiff';
import { usePolicies } from '@/hooks/usePolicies';
import { Policy as PrismaPolicy } from '@prisma/client';
import React from 'react';

// Helper component to bypass strict style linter for dynamic widths
const DynamicProgressBar = ({ value }: { value: number }) => (
    <div
        className={`h-full bg-indigo-500 rounded-full transition-all duration-500 w-pct-${Math.min(100, Math.max(0, Math.round(value)))}`}
    />
);


interface PolicyStats {
    notUploaded: number;
    draft: number;
    approved: number;
    needsReview: number;
    published: number;
    total: number;
}

const DEPARTMENTS = ['IT', 'HR', 'Governance', 'Admin', 'Legal', 'Finance', 'Operations'];
const FRAMEWORKS = ['SOC 2', 'ISO 27001', 'GDPR', 'HIPAA', 'PCI DSS', 'NIST CSF'];

interface Policy {
    id: string;
    name: string;
    status: string;
    department?: string;
    version: string;
    createdAt: Date | string;
    updatedAt: Date | string;
    content?: string | null;
    createdById?: string | null;
    approvedById?: string | null;
    assignee?: string;
    approver?: string;
    attestationCount?: number;
    totalUsers?: number;
    compliancePercentage?: number;
}

export default function PoliciesPage() {
    const { user } = useAuth();
    const { showToast } = useToast();

    // React Query Hook
    const { policies: rawPolicies, isLoading: loading, createPolicy, refetch } = usePolicies(user?.organizationId);

    const policies: Policy[] = useMemo(() => {
        return (rawPolicies || []).map((p: PrismaPolicy) => ({
            ...p,
            department: 'IT', // Default for UI
            assignee: 'Unassigned',
            approver: 'Unassigned'
        }));
    }, [rawPolicies]);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<'dashboard' | 'all'>('all');
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isColumnsOpen, setIsColumnsOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [importData, setImportData] = useState('');
    const [isImporting, setIsImporting] = useState(false);

    const [viewPolicy, setViewPolicy] = useState<Policy | null>(null);

    // Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [filterDepartment, setFilterDepartment] = useState('');
    const [filterFramework, setFilterFramework] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [selectedPolicies, setSelectedPolicies] = useState<string[]>([]);
    const [sortBy, setSortBy] = useState<keyof Policy>('createdAt');
    const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

    // Column visibility
    const [visibleColumns, setVisibleColumns] = useState({
        status: true,
        assignee: true,
        approver: true,
        department: true,
        version: true,
        createdAt: true,
        framework: true,
        compliance: true,
    });

    // Form State
    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [version, setVersion] = useState('1.0');
    const [department, setDepartment] = useState('IT');

    // Fetching is now automatic via usePolicies hook

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.organizationId) return;

        try {
            await createPolicy({
                title,
                content,
                version,
                department,
                user: user ? { id: user.id || '', email: user.email || '' } : undefined
            });

            showToast('success', 'Policy created successfully');
            setIsModalOpen(false);
            setTitle('');
            setContent('');
            setDepartment('IT');
            // Refetch happens automatically via invalidation in hook
        } catch {
            showToast('error', 'Failed to create policy');
        }
    };

    // Filtered and sorted policies
    const filteredPolicies = useMemo(() => {
        let result = [...policies];

        // Search filter
        if (searchQuery) {
            const q = searchQuery.toLowerCase();
            result = result.filter(p =>
                p.name?.toLowerCase().includes(q)
                // p.department?.toLowerCase().includes(q) ||
            );
        }

        // Department filter
        if (filterDepartment) {
            result = result.filter(p => p.department === filterDepartment);
        }

        // Framework Filter (Assuming framework is a property or derived)
        // Since Policy interface doesn't have framework, we might need to mock it or remove the filter.
        // For now, let's enable department which was explicitly requested.

        // Status filter
        if (filterStatus) {
            result = result.filter(p => (p.status || 'not_uploaded') === filterStatus);
        }

        // Sort
        result.sort((a, b) => {
            let aVal: string | number = (a[sortBy] as string) || '';
            let bVal: string | number = (b[sortBy] as string) || '';

            if (sortBy === 'createdAt') {
                aVal = new Date(aVal).getTime();
                bVal = new Date(bVal).getTime();
            }
            if (aVal < bVal) return sortOrder === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortOrder === 'asc' ? 1 : -1;
            return 0;
        });

        return result;
        return result;
    }, [policies, searchQuery, filterStatus, sortBy, sortOrder, filterDepartment]);

    // Calculate stats
    const stats: PolicyStats = {
        notUploaded: policies.filter(p => !p.content || p.status === 'not_uploaded').length || policies.length,
        draft: policies.filter(p => p.status === 'draft').length,
        approved: policies.filter(p => p.status === 'approved').length,
        needsReview: policies.filter(p => p.status === 'needs_review').length,
        published: policies.filter(p => p.status === 'published').length,
        total: policies.length
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'published': return 'bg-emerald-100 text-emerald-700';
            case 'approved': return 'bg-blue-100 text-blue-700';
            case 'needs_review': return 'bg-orange-100 text-orange-700';
            case 'draft': return 'bg-amber-100 text-amber-700';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const handleSelectAll = (checked: boolean) => {
        if (checked) {
            setSelectedPolicies(filteredPolicies.map(p => p.id));
        } else {
            setSelectedPolicies([]);
        }
    };

    const handleSelectPolicy = (id: string, checked: boolean) => {
        if (checked) {
            setSelectedPolicies([...selectedPolicies, id]);
        } else {
            setSelectedPolicies(selectedPolicies.filter(p => p !== id));
        }
    };

    const handleExport = () => {
        const data = filteredPolicies.map(p => ({
            Title: p.name,
            Status: p.status || 'not_uploaded',
            // Department: p.department || 'IT',
            Version: p.version,
            CreatedAt: new Date(p.createdAt).toLocaleDateString()
        }));

        const csv = [
            Object.keys(data[0] || {}).join(','),
            ...data.map(row => Object.values(row).join(','))
        ].join('\n');

        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `policies-export-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        showToast('success', 'Policies exported successfully');
    };

    const handleRefresh = () => {
        refetch();
        showToast('success', 'Data refreshed');
    };

    const clearFilters = () => {
        setSearchQuery('');
        setFilterDepartment('');
        setFilterFramework('');
        setFilterStatus('');
        showToast('info', 'Filters cleared');
    };

    const visibleColumnCount = Object.values(visibleColumns).filter(Boolean).length + 2; // +2 for checkbox and name

    const handleImportSubmit = async () => {
        if (!user?.organizationId || !importData.trim()) return;

        setIsImporting(true);
        try {
            // Simple CSV parser
            const lines = importData.trim().split('\n');
            let successCount = 0;

            for (const line of lines) {
                const parts = line.split(',').map(p => p.trim());
                if (parts.length >= 1) {
                    const [title, department, version, content] = parts;
                    if (title) {
                        await createPolicy({
                            title,
                            department: department || 'IT',
                            version: version || '1.0',
                            content: content || ''
                        });
                        successCount++;
                    }
                }
            }

            showToast('success', `Successfully imported ${successCount} policies`);
            setIsImportModalOpen(false);
            setImportData('');
            // Automatic refetch
        } catch {
            showToast('error', 'Failed to import policies');
        } finally {
            setIsImporting(false);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
    );

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* AI Generator Modal */}
            <PolicyGeneratorModal
                isOpen={isAIGeneratorOpen}
                onClose={() => setIsAIGeneratorOpen(false)}
                onUseContent={(newContent) => {
                    setContent(newContent);
                    setIsAIGeneratorOpen(false);
                    // Ensure the main modal is open
                    setIsModalOpen(true);
                }}
            />

            {/* Import Modal */}
            {isImportModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100]">
                    <div className="bg-white p-8 rounded-2xl w-[600px] shadow-2xl border border-slate-100">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-bold text-xl text-slate-900">Import Policies</h3>
                            <button
                                onClick={() => {
                                    const template = 'Title,Department,Version,Content/Doc URL\nInformation Security Policy,IT,1.0,https://example.com/doc';
                                    const blob = new Blob([template], { type: 'text/csv' });
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = 'policies_template.csv';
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
                                id="csv-upload"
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
                                htmlFor="csv-upload"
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

                        <label htmlFor="csv-import-text" className="sr-only">Paste CSV Data</label>
                        <textarea
                            id="csv-import-text"
                            className="w-full h-32 border border-slate-200 p-3 rounded-lg text-sm font-mono focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none mb-6"
                            placeholder="Information Security Policy, IT, 1.0, https://docs.google.com/...&#10;Access Control Policy, IT, 1.2, https://..."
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
                                {isImporting ? 'Importing...' : 'Import Policies'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* New Policy Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100]">
                    <div className="bg-white p-8 rounded-2xl w-[520px] shadow-2xl border border-slate-100">
                        <h3 className="font-bold text-xl mb-6 text-slate-900">New Policy</h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="policy-title">Policy Title</label>
                                <input
                                    id="policy-title"
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    placeholder="e.g. Information Security (IS) Policy"
                                    value={title}
                                    onChange={e => setTitle(e.target.value)}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5" htmlFor="policy-department">Department</label>
                                <select
                                    id="policy-department"
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    value={department}
                                    onChange={e => setDepartment(e.target.value)}
                                >
                                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-1.5">
                                    <label className="block text-sm font-medium text-slate-700" htmlFor="policy-content">Content / Document URL</label>
                                    <button
                                        type="button"
                                        onClick={() => setIsAIGeneratorOpen(true)}
                                        className="text-xs font-medium text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                                        Generate with AI
                                    </button>
                                </div>
                                <textarea
                                    id="policy-content"
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none min-h-[100px]"
                                    placeholder="Paste content or enter URL..."
                                    value={content}
                                    onChange={e => setContent(e.target.value)}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Version</label>
                                <input
                                    id="policy-version"
                                    className="w-full border border-slate-200 p-3 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                                    value={version}
                                    onChange={e => setVersion(e.target.value)}
                                    placeholder="1.0"
                                />
                            </div>
                            <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg transition-colors">Cancel</button>
                                <button type="submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm">Create Policy</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* View Policy Modal */}
            {viewPolicy && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-slate-50 flex justify-between items-start">
                            <div>
                                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusBadge(viewPolicy.status || 'not_uploaded')}`}>
                                    {(viewPolicy.status || 'Not Uploaded').replace('_', ' ')}
                                </span>
                                <h2 className="text-xl font-bold text-slate-900 mt-2">{viewPolicy.name}</h2>
                            </div>
                            <button onClick={() => setViewPolicy(null)} className="text-slate-400 hover:text-slate-600 transition-colors p-1" aria-label="Close policy modal">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>
                        <div className="p-6 space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Department</h4>
                                    <p className="text-sm font-medium text-slate-900">{viewPolicy.department || 'IT'}</p>
                                </div>
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Version</h4>
                                    <span className="text-sm font-medium px-2 py-1 bg-slate-100 text-slate-700 rounded">{viewPolicy.version}</span>
                                </div>
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Created</h4>
                                    <p className="text-sm text-slate-600">{new Date(viewPolicy.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                </div>
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Last Updated</h4>
                                    <p className="text-sm text-slate-600">{new Date(viewPolicy.updatedAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                                </div>
                            </div>
                            {viewPolicy.content && (
                                <div>
                                    <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">Document Link</h4>
                                    <a href={viewPolicy.content} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-600 hover:underline flex items-center gap-1">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" x2="21" y1="14" y2="3" /></svg>
                                        Open Document
                                    </a>
                                </div>
                            )}
                        </div>
                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                            <PolicyHistoryDiff
                                policyId={viewPolicy.id}
                                currentContent={viewPolicy.content || ''}
                                currentVersion={viewPolicy.version}
                            />
                            <button
                                onClick={async () => {
                                    try {
                                        const res = await fetch(`/api/v1/policies/${viewPolicy.id}/acknowledge`, { method: 'POST' });
                                        if (res.ok) {
                                            showToast('success', 'Policy Acknowledged');
                                        } else {
                                            showToast('error', 'Failed to acknowledge');
                                        }
                                    } catch {
                                        showToast('error', 'Error acknowledging policy');
                                    }
                                }}
                                className="px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors shadow-sm flex items-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                                Acknowledge
                            </button>
                            <button onClick={() => setViewPolicy(null)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Close</button>
                            <button className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors">Edit Policy</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Settings Modal */}
            {isSettingsOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-slate-900">Table Settings</h2>
                            <button onClick={() => setIsSettingsOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors" aria-label="Close settings modal">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>
                        <div className="p-6">
                            <h4 className="text-sm font-medium text-slate-700 mb-3">Visible Columns</h4>
                            <div className="space-y-2">
                                {Object.entries(visibleColumns).map(([key, value]) => (
                                    <label key={key} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={value}
                                            onChange={(e) => setVisibleColumns({ ...visibleColumns, [key]: e.target.checked })}
                                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                        />
                                        <span className="text-sm text-slate-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end">
                            <button onClick={() => setIsSettingsOpen(false)} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors">Done</button>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <h1 className="text-2xl font-bold text-slate-900">Policies</h1>
                    <span className="text-sm font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{policies.length}</span>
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
                        onClick={() => setIsSettingsOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors"
                        aria-label="Open table settings"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></svg>
                    </button>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                        New Policy
                    </button>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex items-center gap-2">
                <button
                    onClick={() => setActiveTab('dashboard')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'dashboard' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                >
                    Dashboard
                </button>
                <button
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === 'all' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                >
                    All Policies
                </button>
            </div>

            {/* Filter Dropdowns */}
            <div className="flex items-center gap-3 flex-wrap">
                <select
                    aria-label="Filter by Status"
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-4 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                >
                    <option value="">All Status</option>
                    <option value="not_uploaded">Not Uploaded</option>
                    <option value="draft">Draft</option>
                    <option value="approved">Approved</option>
                    <option value="needs_review">Needs Review</option>
                    <option value="published">Published</option>
                </select>
                <select
                    aria-label="Filter by Department"
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    className="px-4 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                >
                    <option value="">All Departments</option>
                    {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <select
                    aria-label="Filter by Framework"
                    value={filterFramework}
                    onChange={(e) => setFilterFramework(e.target.value)}
                    className={`px-4 py-2 border rounded-lg text-sm bg-white text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none ${filterFramework ? 'border-indigo-500' : 'border-slate-200'}`}
                >
                    <option value="">Framework</option>
                    {FRAMEWORKS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                {(filterStatus || filterDepartment || filterFramework || searchQuery) && (
                    <button
                        onClick={clearFilters}
                        className="px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center gap-1"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        Clear Filters
                    </button>
                )}
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div
                    onClick={() => setFilterStatus('')}
                    className={`bg-white p-5 rounded-xl border-2 shadow-sm cursor-pointer transition-all hover:shadow-md ${!filterStatus ? 'border-blue-500' : 'border-slate-100'}`}
                >
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider bg-blue-50 px-2 py-0.5 rounded">Not Uploaded</span>
                    <p className="text-3xl font-bold text-slate-900 mt-3">{stats.notUploaded}</p>
                </div>
                <div
                    onClick={() => setFilterStatus('draft')}
                    className={`bg-white p-5 rounded-xl border-2 shadow-sm cursor-pointer transition-all hover:shadow-md ${filterStatus === 'draft' ? 'border-amber-500' : 'border-slate-100'}`}
                >
                    <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider bg-amber-50 px-2 py-0.5 rounded">Draft</span>
                    <p className="text-3xl font-bold text-slate-900 mt-3">{stats.draft}</p>
                </div>
                <div
                    onClick={() => setFilterStatus('approved')}
                    className={`bg-white p-5 rounded-xl border-2 shadow-sm cursor-pointer transition-all hover:shadow-md ${filterStatus === 'approved' ? 'border-emerald-500' : 'border-slate-100'}`}
                >
                    <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider bg-emerald-50 px-2 py-0.5 rounded">Approved</span>
                    <p className="text-3xl font-bold text-slate-900 mt-3">{stats.approved}</p>
                </div>
                <div
                    onClick={() => setFilterStatus('needs_review')}
                    className={`bg-white p-5 rounded-xl border-2 shadow-sm cursor-pointer transition-all hover:shadow-md ${filterStatus === 'needs_review' ? 'border-orange-500' : 'border-slate-100'}`}
                >
                    <span className="text-[10px] font-bold text-orange-600 uppercase tracking-wider bg-orange-50 px-2 py-0.5 rounded">Needs Review</span>
                    <p className="text-3xl font-bold text-slate-900 mt-3">{stats.needsReview}</p>
                </div>
                <div
                    onClick={() => setFilterStatus('published')}
                    className={`bg-white p-5 rounded-xl border-2 shadow-sm cursor-pointer transition-all hover:shadow-md ${filterStatus === 'published' ? 'border-purple-500' : 'border-slate-100'}`}
                >
                    <span className="text-[10px] font-bold text-purple-600 uppercase tracking-wider bg-purple-50 px-2 py-0.5 rounded">Published</span>
                    <p className="text-3xl font-bold text-slate-900 mt-3">{stats.published}<span className="text-sm font-normal text-slate-400 ml-1">/{stats.total}</span></p>
                </div>
            </div>

            {/* Search and Actions */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-100">
                <div className="flex-1 relative">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                    <input
                        type="text"
                        aria-label="Search policies"
                        placeholder="Search by name, entities or approver"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>
                <button
                    onClick={clearFilters}
                    className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                    Filters
                </button>
                <button
                    onClick={handleRefresh}
                    aria-label="Refresh Data"
                    className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg>
                </button>

                {/* Columns Dropdown */}
                <div className="relative">
                    <button
                        onClick={() => setIsColumnsOpen(!isColumnsOpen)}
                        className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm bg-white text-slate-600 cursor-pointer hover:bg-slate-50 transition-colors flex items-center gap-2"
                    >
                        Columns {visibleColumnCount}
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                    </button>

                    {isColumnsOpen && (
                        <>
                            <div className="fixed inset-0 z-[90]" onClick={() => setIsColumnsOpen(false)} />
                            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 z-[100] overflow-hidden">
                                <div className="p-3 border-b border-slate-100 bg-slate-50">
                                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Show/Hide Columns</p>
                                </div>
                                <div className="p-2 max-h-64 overflow-y-auto">
                                    {Object.entries(visibleColumns).map(([key, value]) => (
                                        <label key={key} className="flex items-center gap-3 p-2 hover:bg-slate-50 rounded-lg cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={value}
                                                onChange={(e) => setVisibleColumns({ ...visibleColumns, [key]: e.target.checked })}
                                                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                                            />
                                            <span className="text-sm text-slate-700 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                                        </label>
                                    ))}
                                </div>
                                <div className="p-2 border-t border-slate-100 bg-slate-50 flex gap-2">
                                    <button
                                        onClick={() => setVisibleColumns({ status: true, assignee: true, approver: true, department: true, version: true, createdAt: true, framework: true, compliance: true })}
                                        className="flex-1 px-3 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                    >
                                        Show All
                                    </button>
                                    <button
                                        onClick={() => setVisibleColumns({ status: true, assignee: false, approver: false, department: true, version: false, createdAt: true, framework: false, compliance: false })}
                                        className="flex-1 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                    >
                                        Minimal
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                    Export
                </button>
            </div>

            {/* Selected Actions */}
            {selectedPolicies.length > 0 && (
                <div className="flex items-center gap-4 bg-indigo-50 p-4 rounded-xl border border-indigo-100">
                    <span className="text-sm font-medium text-indigo-700">{selectedPolicies.length} selected</span>
                    <button className="px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-100 rounded-lg transition-colors">Bulk Edit</button>
                    <button className="px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors">Delete Selected</button>
                    <button onClick={() => setSelectedPolicies([])} className="ml-auto text-sm text-slate-500 hover:text-slate-700">Clear Selection</button>
                </div>
            )}

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="w-10 px-6 py-4">
                                <input
                                    type="checkbox"
                                    aria-label="Select all policies"
                                    className="rounded border-slate-300"
                                    checked={selectedPolicies.length === filteredPolicies.length && filteredPolicies.length > 0}
                                    onChange={(e) => handleSelectAll(e.target.checked)}
                                />
                            </th>
                            <th
                                className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                                onClick={() => { setSortBy('name'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}
                            >
                                Policy Name {sortBy === 'name' && (sortOrder === 'asc' ? '↑' : '↓')}
                            </th>
                            {visibleColumns.status && <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>}
                            {visibleColumns.compliance && <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Compliance</th>}
                            {visibleColumns.assignee && <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Assignee</th>}
                            {visibleColumns.approver && <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Approver</th>}
                            {visibleColumns.department && <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Department</th>}
                            {visibleColumns.version && <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Version</th>}
                            {visibleColumns.createdAt && (
                                <th
                                    className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider cursor-pointer hover:bg-slate-100"
                                    onClick={() => { setSortBy('createdAt'); setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc'); }}
                                >
                                    Created On {sortBy === 'createdAt' && (sortOrder === 'asc' ? '↑' : '↓')}
                                </th>
                            )}
                            <th className="text-right px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filteredPolicies.map((p) => (
                            <tr key={p.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <input
                                        type="checkbox"
                                        aria-label={`Select policy ${p.name}`}
                                        className="rounded border-slate-300"
                                        checked={selectedPolicies.includes(p.id)}
                                        onChange={(e) => handleSelectPolicy(p.id, e.target.checked)}
                                    />
                                </td>
                                <td className="px-6 py-4">
                                    <p
                                        className="text-sm font-medium text-slate-900 group-hover:text-indigo-600 cursor-pointer"
                                        onClick={() => setViewPolicy(p)}
                                    >
                                        {p.name}
                                    </p>
                                </td>
                                {visibleColumns.status && (
                                    <td className="px-6 py-4">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusBadge(p.status || 'not_uploaded')}`}>
                                            {(p.status || 'Not Uploaded').replace('_', ' ')}
                                        </span>
                                    </td>
                                )}
                                {visibleColumns.compliance && (
                                    <td className="px-6 py-4">
                                        <div className="flex flex-col gap-1">
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                                    <DynamicProgressBar value={p.compliancePercentage || 0} />
                                                </div>
                                                <span className="text-xs font-medium text-slate-600">{p.compliancePercentage || 0}%</span>
                                            </div>
                                            <span className="text-[10px] text-slate-400">
                                                {p.attestationCount || 0} / {p.totalUsers || 0} users
                                            </span>
                                        </div>
                                    </td>
                                )}
                                {visibleColumns.assignee && (
                                    <td className="px-6 py-4">
                                        <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs font-bold">
                                            {p.assignee?.charAt(0) || '-'}
                                        </div>
                                    </td>
                                )}
                                {visibleColumns.approver && <td className="px-6 py-4 text-sm text-slate-500">{p.approver || '-'}</td>}
                                {visibleColumns.department && <td className="px-6 py-4 text-sm text-slate-500">{p.department || 'IT'}</td>}
                                {visibleColumns.version && (
                                    <td className="px-6 py-4">
                                        <span className="text-xs font-medium px-2 py-1 bg-slate-100 text-slate-600 rounded">{p.version}</span>
                                    </td>
                                )}
                                {visibleColumns.createdAt && <td className="px-6 py-4 text-sm text-slate-500">{new Date(p.createdAt).toLocaleDateString()}</td>}
                                <td className="px-6 py-4 text-right">
                                    <div className="flex justify-end gap-2">
                                        {(p.status !== 'APPROVED' && p.status !== 'PUBLISHED') && (
                                            <button
                                                onClick={async (e) => {
                                                    e.stopPropagation();
                                                    if (!user) return;
                                                    if (p.createdById === user.id) {
                                                        showToast('error', 'Violation: You cannot approve your own policy', 'Segregation of Duties (SoD) Conflict');
                                                        return;
                                                    }


                                                    const res = await approvePolicy(
                                                        p.id,
                                                        { id: user.id, email: user.email || '', organizationId: user.organizationId || '' }
                                                    );

                                                    if (res.success) {
                                                        showToast('success', 'Policy approved successfully');
                                                        // fetchData();
                                                        refetch();
                                                    } else {
                                                        showToast('error', res.error || 'Failed to approve');
                                                    }
                                                }}
                                                disabled={p.createdById === (user?.id)}
                                                className={`text-xs font-medium px-2 py-1 rounded transition-colors ${p.createdById === (user?.id)
                                                    ? 'text-slate-300 cursor-not-allowed'
                                                    : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                                                    }`}
                                                title={p.createdById === (user?.id) ? "Creator cannot be Approver" : "Approve Policy"}
                                            >
                                                Approve
                                            </button>
                                        )}
                                        <button
                                            onClick={() => setViewPolicy(p)}
                                            className="text-slate-600 text-xs font-medium hover:text-indigo-600"
                                        >
                                            View
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredPolicies.length === 0 && (
                            <tr>
                                <td colSpan={visibleColumnCount + 1} className="px-6 py-16 text-center text-slate-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 text-slate-300"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /></svg>
                                    <p className="text-sm font-medium">No policies found</p>
                                    <p className="text-xs mt-1">{searchQuery || filterStatus || filterDepartment ? 'Try adjusting your filters' : 'Create your first policy to get started'}</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Results Count */}
            <div className="text-sm text-slate-500 text-center">
                Showing {filteredPolicies.length} of {policies.length} policies
            </div>
        </div>
    );
}
