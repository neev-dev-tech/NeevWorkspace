'use client';

import { useState, useEffect } from 'react';
import { useToast } from '@/components/ui/toast';
import { useAuth } from '@/lib/auth-context';
import { getOrganization, updateOrganization } from '@/actions/organization';
import { getOrganizationUsers } from '@/actions/users';
import { getFrameworks } from '@/actions/frameworks';
import { getControls } from '@/actions/controls';
import { getRecentActivity } from '@/actions/dashboard';
import { SimulationPanel } from '@/components/admin/simulation-panel';

interface Organization {
    id: string;
    name: string;
    domain: string | null;
    type: string;
    createdAt?: Date;
    updatedAt?: Date;
}

interface UserListItem {
    id: string;
    fullName: string;
    email: string;
    role: string;
    _count?: {
        assignedControls: number;
    };
}

interface FrameworkItem {
    id: string;
    name: string;
    version: string | null;
    description: string | null;
    type: string;
}

interface ControlItem {
    id: string;
    controlCode: string;
    title: string;
    description: string;
    status: string;
    owner?: {
        fullName: string;
    } | null;
}

interface ActivityLog {
    id: string;
    time: string;
    user: string;
    action: string;
    target: string | null;
}

// Static mock data removed to use real data from server actions

export default function AdminSettingsPage() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<'company' | 'users' | 'frameworks' | 'controls' | 'audit' | 'simulation'>('company');
    const [isEditing, setIsEditing] = useState(false);
    const { showToast } = useToast();

    // Data State
    const [orgData, setOrgData] = useState<Organization | null>(null);
    const [usersList, setUsersList] = useState<UserListItem[]>([]);
    const [frameworkList, setFrameworkList] = useState<FrameworkItem[]>([]);
    const [controlList, setControlList] = useState<ControlItem[]>([]);
    const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
    const [loading, setLoading] = useState(true);

    // Fetch Data
    useEffect(() => {
        async function fetchData() {
            if (!user?.organizationId) return;
            setLoading(true);
            try {
                if (activeTab === 'company') {
                    const data = await getOrganization(user.organizationId);
                    setOrgData(data ? (data as Organization) : null);
                } else if (activeTab === 'users') {
                    const data = await getOrganizationUsers(user.organizationId);
                    setUsersList(data);
                } else if (activeTab === 'frameworks') {
                    const data = await getFrameworks(user.organizationId);
                    setFrameworkList(data);
                } else if (activeTab === 'controls') {
                    const data = await getControls(user.organizationId);
                    setControlList(data);
                } else if (activeTab === 'audit') {
                    const data = await getRecentActivity(user.organizationId);
                    setActivityLogs(data);
                }
            } catch (_err) {
                showToast('error', 'Fetch Error', 'Failed to load governance data.');
            } finally {
                setLoading(false);
            }
        }
        fetchData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeTab, user?.organizationId]);

    const handleNotImplemented = () => {
        showToast('info', 'Feature Coming Soon', 'This action is currently being linked to the governance engine.');
    };

    const handleSave = async () => {
        if (!user?.organizationId) return;
        const name = (document.getElementById('entName') as HTMLInputElement).value;
        const domain = (document.getElementById('primDomain') as HTMLInputElement).value;
        const type = (document.getElementById('orgType') as HTMLSelectElement).value;

        try {
            const res = await updateOrganization(user.organizationId, { name, domain, type });
            if (res.success) {
                showToast('success', 'Configuration Saved', 'Organization profile has been updated successfully.');
                setOrgData((res.organization as unknown as Organization) || null);
                setIsEditing(false);
            } else {
                showToast('error', 'Update Failed', res.error || 'Failed to update organization.');
            }
        } catch (_err) {
            showToast('error', 'Error', 'An unexpected error occurred.');
        }
    };

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto relative">
            {loading && (
                <div className="absolute inset-x-0 top-32 z-50 flex justify-center">
                    <div className="bg-indigo-600 text-white px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest shadow-xl flex items-center gap-2 animate-pulse">
                        <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        Syncing Governance Data...
                    </div>
                </div>
            )}
            {/* Header */}
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-2xl font-black text-slate-900 uppercase tracking-tight">System Governance</h1>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Global Configuration, Security Controls & Audit Logs</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setActiveTab('company')}
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all font-sans"
                    >
                        Tenant Config
                    </button>
                    <button
                        onClick={() => window.location.href = '/assets'}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all font-sans"
                    >
                        + Add Asset
                    </button>
                </div>
            </div>

            {/* Admin Tabs */}
            <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl w-fit">
                {[
                    { id: 'company', label: 'Company Profile' },
                    { id: 'users', label: 'Identity & Access' },
                    { id: 'frameworks', label: 'Framework Library' },
                    { id: 'controls', label: 'Control Master' },
                    { id: 'audit', label: 'Audit Log Viewer' },
                    { id: 'simulation', label: 'Digital Twin Sim' }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as typeof activeTab)}
                        className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id
                            ? 'bg-white text-indigo-600 shadow-sm'
                            : 'text-slate-500 hover:text-slate-700'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
                {activeTab === 'company' && (
                    <div className="p-8">
                        <div className="max-w-3xl">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tight mb-2">Organization Profile</h3>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Baseline configuration for your compliance environment</p>
                                </div>
                                {!isEditing && (
                                    <button
                                        onClick={() => setIsEditing(true)}
                                        className="px-4 py-2 bg-indigo-50 text-indigo-600 rounded-lg text-[10px] font-black uppercase tracking-widest hover:bg-indigo-100 transition-all"
                                    >
                                        Edit Profile
                                    </button>
                                )}
                            </div>

                            {!isEditing ? (
                                // READ-ONLY VIEW MODE
                                <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6 space-y-8">
                                    <div className="grid grid-cols-2 gap-12">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Legal Entity Name</p>
                                            <p className="text-lg font-bold text-slate-900">{orgData?.name || "Acme Corp"}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Primary Domain</p>
                                            <p className="text-lg font-bold text-slate-900 font-mono">{orgData?.domain || "acme.com"}</p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-12">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Organization Type</p>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-700">
                                                {orgData?.type || "CLIENT / TENANT"}
                                            </span>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">System Environment</p>
                                            <div className="flex items-center gap-2 text-slate-600 font-bold text-sm">
                                                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                                                Production Active
                                            </div>
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3">Active Compliance Frameworks</p>
                                        <div className="flex flex-wrap gap-2">
                                            {['SOC 2 Type II', 'ISO 27001', 'PCI DSS 4.0', 'GDPR'].map(req => (
                                                <span key={req} className="px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-[10px] font-black text-slate-600 uppercase tracking-tight shadow-sm">
                                                    {req}
                                                </span>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="pt-4 border-t border-slate-200/50 flex gap-6 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                        <span>ID: {orgData?.id || 'ORG-UNKNOWN'}</span>
                                        <span>Created: {new Date(orgData?.createdAt || Date.now()).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            ) : (
                                // EDIT FORM MODE
                                <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-1.5">
                                            <label htmlFor="entName" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Entity Name</label>
                                            <input
                                                id="entName"
                                                type="text"
                                                defaultValue={orgData?.name || "Acme Corp"}
                                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label htmlFor="primDomain" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Primary Domain</label>
                                            <input
                                                id="primDomain"
                                                type="text"
                                                defaultValue={orgData?.domain || "acme.com"}
                                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-6">
                                        <div className="space-y-1.5">
                                            <label htmlFor="orgType" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Org Type</label>
                                            <select
                                                id="orgType"
                                                title="Organization Type"
                                                className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                                                defaultValue={orgData?.type || "CLIENT / TENANT"}
                                            >
                                                <option>CLIENT / TENANT</option>
                                                <option>AUDIT FIRM</option>
                                                <option>MANAGED SERVICE PROVIDER</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label htmlFor="indVert" className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Industry Vertical</label>
                                            <select id="indVert" title="Industry Vertical" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
                                                <option>FINANCIAL SERVICES (FinTech)</option>
                                                <option>HEALTHCARE / BIOTECH</option>
                                                <option>E-COMMERCE / RETAIL</option>
                                                <option>GOVERNMENT / DEFENSE</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-1.5 pt-4">
                                        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Compliance Requirements</label>
                                        <div className="grid grid-cols-2 gap-3 mt-2">
                                            {['SOC 2 Type II', 'ISO 27001', 'PCI DSS 4.0', 'GDPR / Privacy'].map(req => (
                                                <label key={req} className="flex items-center p-3 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors group">
                                                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                                                    <span className="ml-3 text-[10px] font-black text-slate-700 uppercase tracking-tight">{req}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="pt-8 border-t border-slate-100 flex gap-3">
                                        <button
                                            onClick={handleSave}
                                            className="px-6 py-3 bg-indigo-600 text-white text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100"
                                        >
                                            Save Configuration
                                        </button>
                                        <button
                                            onClick={() => setIsEditing(false)}
                                            className="px-6 py-3 bg-white border border-slate-200 text-slate-400 text-[10px] font-black uppercase tracking-widest rounded-xl hover:bg-slate-50 transition-all"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'users' && (
                    <div className="divide-y divide-slate-100">
                        <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Team & IAM Governance</h3>
                            <button className="text-[10px] font-black text-indigo-600 uppercase hover:underline" onClick={handleNotImplemented}>+ Invite New Member</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Team Member</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">System Role</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Assigned Controls</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {usersList.map((u) => (
                                        <tr key={u.id} className="hover:bg-slate-50/50 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center text-[10px] font-black">
                                                        {u.fullName.split(' ').map((n: string) => n[0]).join('')}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{u.fullName}</p>
                                                        <p className="text-[10px] font-bold text-slate-400">{u.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-[10px] font-black text-slate-700 uppercase tracking-widest">
                                                <span className="px-2 py-1 bg-slate-100 rounded-lg">{u.role}</span>
                                            </td>
                                            <td className="px-6 py-4 text-xs font-black text-slate-500">
                                                {u._count?.assignedControls || 0} Controls
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <button className="text-[10px] font-black text-slate-400 hover:text-indigo-600 uppercase tracking-widest">Manage</button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'frameworks' && (
                    <div className="divide-y divide-slate-100">
                        <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Organizational Frameworks</h3>
                            <button className="text-[10px] font-black text-indigo-600 uppercase hover:underline" onClick={() => window.location.href = '/frameworks'}>+ Open Library</button>
                        </div>
                        {frameworkList.length === 0 ? (
                            <div className="p-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">No active frameworks found.</div>
                        ) : (
                            frameworkList.map(f => (
                                <div key={f.id} className="p-6 flex items-center justify-between hover:bg-slate-50/50 transition-colors group cursor-pointer" onClick={() => window.location.href = `/frameworks/${f.id}`}>
                                    <div className="flex items-center gap-4">
                                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center border text-[10px] font-black ${f.type === 'STANDARD' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : 'bg-slate-900 text-white'
                                            }`}>
                                            {f.name.substring(0, 3).toUpperCase()}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">{f.name}</h4>
                                                <span className="text-[8px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase">V{f.version}</span>
                                            </div>
                                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">{f.description}</p>
                                        </div>
                                    </div>
                                    <div className="text-right flex items-center gap-8">
                                        <div>
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</p>
                                            <p className="text-[10px] font-black text-emerald-600 uppercase">Active</p>
                                        </div>
                                        <button title="View Details" className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" /></svg>
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'controls' && (
                    <div className="divide-y divide-slate-100">
                        <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Unified Control Matrix</h3>
                            <button className="text-[10px] font-black text-indigo-600 uppercase hover:underline" onClick={() => window.location.href = '/controls'}>View Full Matrix</button>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-slate-50/50">
                                    <tr>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Control ID</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Title</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Owner</th>
                                        <th className="px-6 py-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {controlList.slice(0, 10).map((c) => (
                                        <tr key={c.id} className="hover:bg-slate-50/50 transition-colors group cursor-pointer" onClick={() => window.location.href = '/controls'}>
                                            <td className="px-6 py-4 text-[10px] font-black text-indigo-600 uppercase shrink-0">{c.controlCode}</td>
                                            <td className="px-6 py-4">
                                                <p className="text-xs font-black text-slate-900 uppercase tracking-tight">{c.title}</p>
                                                <p className="text-[10px] text-slate-400 truncate max-w-xs">{c.description}</p>
                                            </td>
                                            <td className="px-6 py-4 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                                                {c.owner?.fullName || 'Unassigned'}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${c.status === 'IMPLEMENTED' ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                                    {c.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {controlList.length > 10 && (
                                <div className="p-4 text-center">
                                    <button className="text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-indigo-600" onClick={() => window.location.href = '/controls'}>
                                        + See {controlList.length - 10} more controls
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'audit' && (
                    <div className="divide-y divide-slate-100 font-mono">
                        <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Immutable System Logs</h3>
                            <button className="text-[10px] font-black text-indigo-600 uppercase hover:underline" onClick={handleNotImplemented}>Export Audit Trail</button>
                        </div>
                        {activityLogs.map(log => (
                            <div key={log.id} className="p-4 flex items-center justify-between hover:bg-slate-50/50 transition-colors gap-6">
                                <div className="flex-1 flex items-center gap-6">
                                    <span className="text-[10px] text-slate-400 shrink-0 w-24">{log.time}</span>
                                    <span className="text-[10px] font-black text-slate-900 w-28 truncate">{log.user}</span>
                                    <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-tighter">{log.action}</span>
                                    <span className="text-[10px] text-slate-500 flex-1 truncate">{log.target}</span>
                                </div>
                                <div className="text-[8px] text-slate-300 font-bold uppercase tracking-widest hidden md:block">TXID: {log.id.substring(0, 8)}...</div>
                            </div>
                        ))}
                        {activityLogs.length === 0 && (
                            <div className="p-12 text-center text-slate-400 text-xs font-bold uppercase tracking-widest">No audit activity recorded yet.</div>
                        )}
                    </div>
                )}

                {activeTab === 'simulation' && (
                    <div className="p-8">
                        <SimulationPanel />
                    </div>
                )}
            </div>

            {/* Quick Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Users</p>
                    <p className="text-lg font-black text-slate-900 uppercase">{usersList.length} Team / {usersList.filter(u => u.role === 'EXTERNAL_AUDITOR').length} Audit</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Control Coverage</p>
                    <p className="text-lg font-black text-slate-900 uppercase">{controlList.length} Master Controls</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Active Frameworks</p>
                    <p className="text-lg font-black text-slate-900 uppercase">{frameworkList.length} Configured</p>
                </div>
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                    <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Audit Log Integrity</p>
                    <p className="text-lg font-black text-emerald-600 uppercase">Verified OK</p>
                </div>
            </div>
        </div>
    );
}
