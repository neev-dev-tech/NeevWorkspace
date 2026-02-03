'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getVendors, createVendor, deleteVendor, assessVendor, getVendorStats } from '@/actions/vendors';
import { useToast } from '@/components/ui/toast';
import { useConfirmDialog } from '@/components/ui/confirm-dialog';
import { DashboardSkeleton } from '@/components/ui/skeleton';
import { Input, Select, Button } from '@/components/ui/form-elements';

interface Vendor {
    id: string;
    name: string;
    category: string;
    riskLevel: string;
    status: string;
    dataAccess: string | null;
    lastAssessedAt: Date | null;
    createdAt: Date;
}

export default function VendorsPage() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const { confirm } = useConfirmDialog();

    const [vendors, setVendors] = useState<Vendor[]>([]);
    const [stats, setStats] = useState({ total: 0, assessed: 0, pending: 0, notAssessed: 0, highRisk: 0 });
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [filter, setFilter] = useState<'all' | 'ASSESSED' | 'PENDING' | 'NOT_ASSESSED'>('all');

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        category: 'Cloud Provider',
        riskLevel: 'MEDIUM',
        dataAccess: [] as string[]
    });

    const fetchData = useCallback(async () => {
        if (!user?.organizationId) return;

        try {
            const [vendorData, statsData] = await Promise.all([
                getVendors(user.organizationId),
                getVendorStats(user.organizationId)
            ]);
            setVendors(vendorData);
            setStats(statsData);
        } catch (_error) {
            showToast('error', 'Failed to load vendors');
        } finally {
            setLoading(false);
        }
    }, [user, showToast]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.organizationId) return;

        const result = await createVendor(user.organizationId, {
            ...formData,
            dataAccess: JSON.stringify(formData.dataAccess)
        });
        if (result.success) {
            showToast('success', 'Vendor created', `${formData.name} has been added.`);
            setIsModalOpen(false);
            setFormData({ name: '', category: 'Cloud Provider', riskLevel: 'MEDIUM', dataAccess: [] });
            fetchData();
        } else {
            showToast('error', 'Failed to create vendor', result.error);
        }
    };

    const handleDelete = async (vendor: Vendor) => {
        const confirmed = await confirm({
            title: 'Delete Vendor',
            message: `Are you sure you want to delete "${vendor.name}"? This action cannot be undone.`,
            confirmLabel: 'Delete',
            variant: 'danger'
        });

        if (confirmed) {
            const result = await deleteVendor(vendor.id);
            if (result.success) {
                showToast('success', 'Vendor deleted');
                fetchData();
            } else {
                showToast('error', 'Failed to delete vendor');
            }
        }
    };

    const handleAssess = async (vendor: Vendor, riskLevel: string) => {
        const result = await assessVendor(vendor.id, riskLevel);
        if (result.success) {
            showToast('success', 'Vendor assessed', `${vendor.name} marked as ${riskLevel} risk.`);
            fetchData();
        } else {
            showToast('error', 'Failed to assess vendor');
        }
    };

    const filteredVendors = vendors.filter(v => filter === 'all' || v.status === filter);

    const getRiskBadge = (risk: string) => {
        switch (risk) {
            case 'HIGH': case 'CRITICAL': return 'bg-red-100 text-red-700';
            case 'MEDIUM': return 'bg-amber-100 text-amber-700';
            case 'LOW': return 'bg-emerald-100 text-emerald-700';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'ASSESSED': return 'bg-emerald-100 text-emerald-700';
            case 'PENDING': return 'bg-blue-100 text-blue-700';
            case 'NOT_ASSESSED': return 'bg-slate-100 text-slate-600';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const parseDataAccess = (data: string | null): string[] => {
        if (!data) return [];
        try {
            return JSON.parse(data);
        } catch {
            return [];
        }
    };

    if (loading) return <DashboardSkeleton />;

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100]">
                    <div className="bg-white p-8 rounded-2xl w-[500px] shadow-2xl border border-slate-100 animate-scale-in">
                        <h3 className="font-bold text-xl mb-6 text-slate-900">Add Vendor</h3>
                        <form onSubmit={handleSubmit} className="space-y-5">
                            <Input
                                label="Vendor Name"
                                placeholder="e.g. Amazon Web Services"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                required
                            />

                            <Select
                                label="Category"
                                value={formData.category}
                                onChange={e => setFormData({ ...formData, category: e.target.value })}
                                options={[
                                    { value: 'Cloud Provider', label: 'Cloud Provider' },
                                    { value: 'CRM', label: 'CRM' },
                                    { value: 'Communication', label: 'Communication' },
                                    { value: 'Software', label: 'Software' },
                                    { value: 'Infrastructure', label: 'Infrastructure' },
                                    { value: 'Security', label: 'Security' },
                                    { value: 'HR', label: 'HR' },
                                    { value: 'Other', label: 'Other' }
                                ]}
                            />

                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Initial Risk Level</label>
                                <div className="flex gap-2">
                                    {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map(level => (
                                        <button
                                            key={level}
                                            type="button"
                                            onClick={() => setFormData({ ...formData, riskLevel: level })}
                                            className={`flex-1 py-2 px-3 rounded-lg text-xs font-medium border transition-all ${formData.riskLevel === level
                                                ? getRiskBadge(level) + ' border-current'
                                                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                                                }`}
                                        >
                                            {level}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="flex gap-3 justify-end pt-4 border-t border-slate-100">
                                <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                                <Button type="submit" variant="primary">Add Vendor</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Vendor Management</h1>
                    <p className="text-slate-500 mt-1">Assess and monitor third-party risk</p>
                </div>
                <Button
                    onClick={() => setIsModalOpen(true)}
                    icon={<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="M12 5v14" /></svg>}
                >
                    Add Vendor
                </Button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Vendors</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Assessed</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.assessed}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Pending</p>
                    <p className="text-3xl font-bold text-blue-600 mt-1">{stats.pending}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Not Assessed</p>
                    <p className="text-3xl font-bold text-slate-600 mt-1">{stats.notAssessed}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">High Risk</p>
                    <p className="text-3xl font-bold text-red-600 mt-1">{stats.highRisk}</p>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2">
                {(['all', 'ASSESSED', 'PENDING', 'NOT_ASSESSED'] as const).map(f => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                            ? 'bg-slate-900 text-white'
                            : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                            }`}
                    >
                        {f === 'all' ? 'All' : f.replace('_', ' ')}
                    </button>
                ))}
            </div>

            {/* Vendors Table */}
            <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-100">
                        <tr>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Vendor Name</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Category</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Risk Level</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Data Access</th>
                            <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Last Assessed</th>
                            <th className="text-right px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                        {filteredVendors.map((vendor) => (
                            <tr key={vendor.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-6 py-4">
                                    <p className="text-sm font-medium text-slate-900 group-hover:text-indigo-600 cursor-pointer">{vendor.name}</p>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-600">{vendor.category}</td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getRiskBadge(vendor.riskLevel)}`}>
                                        {vendor.riskLevel}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusBadge(vendor.status)}`}>
                                        {vendor.status.replace('_', ' ')}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-1">
                                        {parseDataAccess(vendor.dataAccess).slice(0, 2).map(d => (
                                            <span key={d} className="text-[10px] font-medium px-2 py-0.5 bg-slate-100 text-slate-600 rounded">{d}</span>
                                        ))}
                                        {parseDataAccess(vendor.dataAccess).length === 0 && (
                                            <span className="text-xs text-slate-400">-</span>
                                        )}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-sm text-slate-500">
                                    {vendor.lastAssessedAt ? new Date(vendor.lastAssessedAt).toLocaleDateString() : '-'}
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <div className="flex items-center justify-end gap-2">
                                        {vendor.status === 'NOT_ASSESSED' && (
                                            <button
                                                onClick={() => handleAssess(vendor, vendor.riskLevel)}
                                                className="text-indigo-600 text-xs font-medium hover:underline"
                                            >
                                                Assess
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDelete(vendor)}
                                            className="text-red-500 text-xs font-medium hover:underline"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredVendors.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-6 py-16 text-center text-slate-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 text-slate-300"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
                                    <p className="text-sm font-medium">No vendors found</p>
                                    <p className="text-xs mt-1">Add your first vendor to get started</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
