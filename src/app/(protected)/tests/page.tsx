'use client';

import { useState } from 'react';
import { useToast } from '@/components/ui/toast'; // Assuming this hook exists or we just use simple alert for simulated logic

// --- Modal Component (Inline for simplicity or could be separate) ---
function AddTestModal({ isOpen, onClose, onAdd }: { isOpen: boolean, onClose: () => void, onAdd: (test: Omit<AutomatedTest, 'id' | 'status' | 'lastRun'>) => void }) {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        framework: 'SOC 2',
        type: 'automated' as 'automated' | 'manual'
    });

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAdd(formData);
        onClose();
        setFormData({ name: '', description: '', framework: 'SOC 2', type: 'automated' });
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-[500px] shadow-2xl">
                <h2 className="text-xl font-bold mb-4">Add Compliance Test</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Test Name</label>
                        <input
                            required
                            className="w-full border rounded-lg p-2"
                            value={formData.name}
                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                            placeholder="e.g. Encryption Check"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Description</label>
                        <input
                            required
                            className="w-full border rounded-lg p-2"
                            value={formData.description}
                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                            placeholder="What does this test verify?"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Framework</label>
                            <select
                                className="w-full border rounded-lg p-2 bg-white"
                                value={formData.framework}
                                onChange={e => setFormData({ ...formData, framework: e.target.value })}
                            >
                                <option>SOC 2</option>
                                <option>ISO 27001</option>
                                <option>HIPAA</option>
                                <option>PCI DSS</option>
                                <option>GDPR</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Type</label>
                            <select
                                className="w-full border rounded-lg p-2 bg-white"
                                value={formData.type}
                                onChange={e => setFormData({ ...formData, type: e.target.value as 'automated' | 'manual' })}
                            >
                                <option value="automated">Automated</option>
                                <option value="manual">Manual</option>
                            </select>
                        </div>
                    </div>
                    <div className="flex justify-end gap-2 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Add Test</button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// --- Main Page ---

type TestStatus = 'passed' | 'failed' | 'pending' | 'running';

interface AutomatedTest {
    id: string;
    name: string;
    description: string;
    status: TestStatus;
    lastRun: string;
    framework: string;
    type: 'automated' | 'manual';
}

const mockTests: AutomatedTest[] = [
    { id: '1', name: 'AWS S3 Bucket Public Access Check', description: 'Verify no S3 buckets have public access enabled', status: 'passed', lastRun: '2 hours ago', framework: 'SOC 2', type: 'automated' },
    { id: '2', name: 'MFA Enabled for All Users', description: 'Check if MFA is enabled for all IAM users', status: 'passed', lastRun: '2 hours ago', framework: 'ISO 27001', type: 'automated' },
    { id: '3', name: 'Database Encryption at Rest', description: 'Verify databases have encryption enabled', status: 'failed', lastRun: '3 hours ago', framework: 'PCI DSS', type: 'automated' },
    { id: '4', name: 'Security Group Port Scan', description: 'Check for overly permissive security groups', status: 'running', lastRun: 'Running...', framework: 'SOC 2', type: 'automated' },
    { id: '5', name: 'Password Policy Compliance', description: 'Verify password policy meets requirements', status: 'passed', lastRun: '5 hours ago', framework: 'HIPAA', type: 'automated' },
    { id: '6', name: 'Access Review Documentation', description: 'Quarterly access review completed and documented', status: 'pending', lastRun: 'Not run', framework: 'SOC 2', type: 'manual' },
    { id: '7', name: 'Incident Response Plan Test', description: 'Annual incident response tabletop exercise', status: 'pending', lastRun: 'Not run', framework: 'ISO 27001', type: 'manual' },
];

export default function TestsPage() {
    const [tests, setTests] = useState<AutomatedTest[]>(mockTests);
    const [filter, setFilter] = useState<'all' | 'automated' | 'manual'>('all');
    const [statusFilter, setStatusFilter] = useState<'all' | TestStatus>('all');
    const [showAddModal, setShowAddModal] = useState(false);

    const handleRunTest = (id: string) => {
        setTests(currentTests =>
            currentTests.map(test =>
                test.id === id ? { ...test, status: 'running', lastRun: 'Running...' } : test
            )
        );

        // Simulate test execution
        setTimeout(() => {
            setTests(currentTests =>
                currentTests.map(test => {
                    if (test.id === id) {
                        const isSuccess = Math.random() > 0.3; // 70% chance of success
                        return {
                            ...test,
                            status: isSuccess ? 'passed' : 'failed',
                            lastRun: 'Just now'
                        };
                    }
                    return test;
                })
            );
        }, 2000);
    };

    const runAllTests = () => {
        tests.forEach(test => {
            if (test.type === 'automated') {
                handleRunTest(test.id);
            }
        });
    };

    const handleAddTest = (newTest: Omit<AutomatedTest, 'id' | 'status' | 'lastRun'>) => {
        const test: AutomatedTest = {
            id: Math.random().toString(36).substr(2, 9),
            ...newTest,
            status: 'pending',
            lastRun: 'Not run'
        };
        setTests([test, ...tests]);
    };

    const filteredTests = tests.filter(test => {
        if (filter !== 'all' && test.type !== filter) return false;
        if (statusFilter !== 'all' && test.status !== statusFilter) return false;
        return true;
    });

    const stats = {
        total: tests.length,
        passed: tests.filter(t => t.status === 'passed').length,
        failed: tests.filter(t => t.status === 'failed').length,
        pending: tests.filter(t => t.status === 'pending').length,
    };

    const getStatusColor = (status: TestStatus) => {
        switch (status) {
            case 'passed': return 'bg-emerald-100 text-emerald-700';
            case 'failed': return 'bg-red-100 text-red-700';
            case 'pending': return 'bg-slate-100 text-slate-600';
            case 'running': return 'bg-blue-100 text-blue-700';
        }
    };

    const getStatusIcon = (status: TestStatus) => {
        switch (status) {
            case 'passed': return (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
            );
            case 'failed': return (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
            );
            case 'pending': return (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
            );
            case 'running': return (
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-spin"><path d="M21 12a9 9 0 1 1-6.219-8.56" /></svg>
            );
        }
    };

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Automated Tests</h1>
                    <p className="text-slate-500 mt-1">Monitor compliance checks and security tests</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={runAllTests} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-600 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></svg>
                        Run All Tests
                    </button>
                    <button onClick={() => setShowAddModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>
                        Add Test
                    </button>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Tests</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Passed</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.passed}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Failed</p>
                    <p className="text-3xl font-bold text-red-600 mt-1">{stats.failed}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Pending</p>
                    <p className="text-3xl font-bold text-slate-600 mt-1">{stats.pending}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-100">
                <div className="flex gap-2">
                    {(['all', 'automated', 'manual'] as const).map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}
                        </button>
                    ))}
                </div>
                <div className="h-6 w-px bg-slate-200"></div>
                <div className="flex gap-2">
                    {(['all', 'passed', 'failed', 'pending', 'running'] as const).map(s => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${statusFilter === s
                                ? 'bg-indigo-600 text-white'
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                }`}
                        >
                            {s.charAt(0).toUpperCase() + s.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Tests Table */}
            <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Test Name</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Framework</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Type</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Last Run</th>
                            <th className="text-right px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filteredTests.map(test => (
                            <tr key={test.id} className="hover:bg-slate-50/50 transition-colors">
                                <td className="px-6 py-4">
                                    <p className="text-sm font-medium text-slate-900">{test.name}</p>
                                    <p className="text-xs text-slate-500 mt-0.5">{test.description}</p>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="text-xs font-medium px-2.5 py-1 bg-indigo-50 text-indigo-700 rounded-full">{test.framework}</span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${test.type === 'automated' ? 'bg-violet-50 text-violet-700' : 'bg-amber-50 text-amber-700'
                                        }`}>
                                        {test.type.charAt(0).toUpperCase() + test.type.slice(1)}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusColor(test.status)}`}>
                                        {getStatusIcon(test.status)}
                                        {test.status.charAt(0).toUpperCase() + test.status.slice(1)}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-xs text-slate-500">{test.lastRun}</td>
                                <td className="px-6 py-4 text-right">
                                    <button
                                        onClick={() => handleRunTest(test.id)}
                                        disabled={test.status === 'running'}
                                        className="text-indigo-600 text-xs font-medium hover:underline disabled:opacity-50 disabled:no-underline"
                                    >
                                        {test.status === 'running' ? 'Running...' : 'Run'}
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <AddTestModal
                isOpen={showAddModal}
                onClose={() => setShowAddModal(false)}
                onAdd={handleAddTest}
            />
        </div>
    );
}
