'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { AddConsentModal } from '@/components/dpdp/AddConsentModal';
import { AddROPAModal } from '@/components/dpdp/AddROPAModal';
import { AddDSRModal } from '@/components/dpdp/AddDSRModal';

export default function DPDPPage({
    consentData,
    dsrData,
    ropaData
}: {
    consentData: any[],
    dsrData: any[],
    ropaData: any[]
}) {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('consent');
    const [showConsentModal, setShowConsentModal] = useState(false);
    const [showROPAModal, setShowROPAModal] = useState(false);
    const [showDSRModal, setShowDSRModal] = useState(false);

    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Privacy & DPDP Compliance</h1>
                    <p className="text-slate-500">Manage Consent, Data Principal Rights, and Processing Activities</p>
                </div>
                <div className="flex gap-2">
                    {activeTab === 'consent' && (
                        <button type="button" onClick={() => setShowConsentModal(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                            + Record Consent
                        </button>
                    )}
                    {activeTab === 'ropa' && (
                        <button type="button" onClick={() => setShowROPAModal(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                            + Add Activity
                        </button>
                    )}
                    {activeTab === 'dsr' && (
                        <button type="button" onClick={() => setShowDSRModal(true)} className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
                            + New Request
                        </button>
                    )}
                </div>
            </div>

            {/* Tabs */}
            <div className="border-b border-slate-200">
                <nav className="-mb-px flex space-x-8">
                    {['consent', 'dsr', 'ropa'].map((tab) => (
                        <button type="button"
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`
                                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm capitalize
                                ${activeTab === tab
                                    ? 'border-indigo-500 text-indigo-600'
                                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'}
                            `}
                        >
                            {tab === 'dsr' ? 'DSR Requests' : tab === 'ropa' ? 'Processing Activities (ROPA)' : 'Consent Log'}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Content */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">

                {activeTab === 'consent' && (
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Data Principal</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Purpose</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Notice Version</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {consentData.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">No consent records found</td>
                                </tr>
                            ) : (
                                consentData.map((c) => (
                                    <tr key={c.id}>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{c.dataPrincipal}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{c.purpose}</td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full text-xs font-semibold">{c.status}</span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{c.noticeVersion}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{new Date(c.grantedAt).toLocaleDateString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}

                {activeTab === 'ropa' && (
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Process Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Purpose</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Lawful Basis</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Retention</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Categories</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {ropaData.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">No processing activities recorded</td>
                                </tr>
                            ) : (
                                ropaData.map((r) => (
                                    <tr key={r.id}>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{r.processName}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{r.purpose}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{r.lawfulBasis}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{r.dataRetention}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{r.dataCategories}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}

                {activeTab === 'dsr' && (
                    <table className="min-w-full divide-y divide-slate-200">
                        <thead className="bg-slate-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Request ID</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Data Principal</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Due Date</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-200">
                            {dsrData.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-slate-500">No active requests</td>
                                </tr>
                            ) : (
                                dsrData.map((d) => (
                                    <tr key={d.id}>
                                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{d.requestId}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            <span className="px-2 py-1 bg-slate-100 text-slate-700 rounded text-xs font-semibold">{d.type}</span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{d.dataPrincipal}</td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${d.status === 'OPEN' ? 'bg-blue-100 text-blue-700' :
                                                d.status === 'IN_PROGRESS' ? 'bg-amber-100 text-amber-700' :
                                                    d.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                                                }`}>
                                                {d.status.replace('_', ' ')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{new Date(d.dueDate).toLocaleDateString()}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            <AddConsentModal isOpen={showConsentModal} onClose={() => setShowConsentModal(false)} organizationId={user?.organizationId || ''} />
            <AddROPAModal isOpen={showROPAModal} onClose={() => setShowROPAModal(false)} organizationId={user?.organizationId || ''} />
            <AddDSRModal isOpen={showDSRModal} onClose={() => setShowDSRModal(false)} organizationId={user?.organizationId || ''} />
        </div>
    );
}
