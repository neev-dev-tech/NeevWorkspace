'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useToast } from '@/components/ui/toast';

interface Certification {
    id: string;
    name: string;
    status: 'active' | 'expired' | 'pending';
    validUntil: string;
    issuedBy: string;
    documentUrl?: string;
}

interface TrustSettings {
    publicPageEnabled: boolean;
    publicPageUrl: string;
    ndaRequired: boolean;
    showCertifications: boolean;
    showPolicies: boolean;
    showSecurityPractices: boolean;
    customMessage: string;
    companyName: string;
    logoUrl: string;
}

const defaultCertifications: Certification[] = [
    { id: '1', name: 'SOC 2 Type II', status: 'active', validUntil: '2024-12-15', issuedBy: 'Deloitte' },
    { id: '2', name: 'ISO 27001', status: 'active', validUntil: '2024-11-20', issuedBy: 'BSI Group' },
    { id: '3', name: 'GDPR', status: 'active', validUntil: '2025-10-01', issuedBy: 'TrustArc' },
    { id: '4', name: 'HIPAA', status: 'pending', validUntil: '', issuedBy: '' },
];

const features = [
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
        ),
        title: 'Simplify Compliance',
        description: 'Get and stay compliant, effortlessly.',
        color: 'bg-emerald-50 text-emerald-600',
        link: '/frameworks'
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M16 22H6a2 2 0 0 1-2-2V4c0-1.1.9-2 2-2h8l6 6v12a2 2 0 0 1-2 2" /><path d="M12 18v-6" /><path d="m9 15 3 3 3-3" /></svg>
        ),
        title: 'Streamline Audits',
        description: 'Share. Track. Close audits faster.',
        color: 'bg-blue-50 text-blue-600',
        link: '/evidence'
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>
        ),
        title: 'Empower Your Employees',
        description: 'Train teams to build a security-first culture.',
        color: 'bg-violet-50 text-violet-600',
        link: '/organization'
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" /><path d="M12 9v4" /><path d="M12 17h.01" /></svg>
        ),
        title: 'Monitor Cyber Risk',
        description: 'Build a live, collaborative risk program.',
        color: 'bg-red-50 text-red-600',
        link: '/risks'
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="m18 8 4 4-4 4" /><path d="M22 12h-8" /></svg>
        ),
        title: 'Validate User Privileges',
        description: 'Control and audit access with ease.',
        color: 'bg-amber-50 text-amber-600',
        link: '/controls'
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="5" rx="2" /><line x1="2" x2="22" y1="10" y2="10" /></svg>
        ),
        title: 'Manage Asset Inventory',
        description: 'Track and secure all critical assets.',
        color: 'bg-cyan-50 text-cyan-600',
        link: '/cloud'
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22v-4" /><path d="M7 12H2v4a2 2 0 0 0 2 2h3" /><path d="M22 12h-5v4a2 2 0 0 0 2 2h3v-6z" /><path d="M22 12V8a2 2 0 0 0-2-2h-3" /><path d="M7 12V8a2 2 0 0 1 2-2h3" /><path d="M10 2v4" /><path d="M14 2v4" /><path d="M12 12V6" /></svg>
        ),
        title: 'Demonstrate Trust',
        description: 'Spotlight your security posture.',
        color: 'bg-indigo-50 text-indigo-600',
        link: '/vault'
    },
    {
        icon: (
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><circle cx="12" cy="10" r="4" /></svg>
        ),
        title: 'Assess Third Party Risk',
        description: 'Manage vendor risk with real insight.',
        color: 'bg-orange-50 text-orange-600',
        link: '/vendors'
    },
];

export default function TrustPage() {
    const router = useRouter();
    const { showToast } = useToast();

    const [certifications, setCertifications] = useState<Certification[]>(defaultCertifications);
    const [settings, setSettings] = useState<TrustSettings>({
        publicPageEnabled: true,
        publicPageUrl: 'trust.yourcompany.com',
        ndaRequired: false,
        showCertifications: true,
        showPolicies: true,
        showSecurityPractices: true,
        customMessage: 'We take security seriously. Our commitment to protecting your data is demonstrated through our comprehensive security program.',
        companyName: 'Your Company',
        logoUrl: '',
    });

    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [isAddCertModalOpen, setIsAddCertModalOpen] = useState(false);
    const [editingSettings, setEditingSettings] = useState<TrustSettings>(settings);
    const [newCert, setNewCert] = useState({
        name: '',
        validUntil: '',
        issuedBy: '',
    });

    const handleSaveSettings = () => {
        setSettings(editingSettings);
        setIsSettingsModalOpen(false);
        showToast('success', 'Trust page settings saved');
    };

    const handleAddCertification = () => {
        if (!newCert.name) {
            showToast('error', 'Please enter certification name');
            return;
        }

        const cert: Certification = {
            id: Date.now().toString(),
            name: newCert.name,
            status: newCert.validUntil ? 'active' : 'pending',
            validUntil: newCert.validUntil,
            issuedBy: newCert.issuedBy,
        };

        setCertifications(prev => [...prev, cert]);
        setIsAddCertModalOpen(false);
        setNewCert({ name: '', validUntil: '', issuedBy: '' });
        showToast('success', 'Certification added');
    };

    const handleRemoveCertification = (certId: string) => {
        setCertifications(prev => prev.filter(c => c.id !== certId));
        showToast('success', 'Certification removed');
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active': return 'bg-emerald-100 text-emerald-700';
            case 'expired': return 'bg-red-100 text-red-700';
            case 'pending': return 'bg-amber-100 text-amber-700';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    return (
        <div className="space-y-8 max-w-[1400px] mx-auto">
            {/* Settings Modal */}
            {isSettingsModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-2xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-slate-50 flex justify-between items-center sticky top-0 z-10">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Configure Trust Page</h2>
                                <p className="text-xs text-slate-500 mt-0.5">Customize your public trust page settings</p>
                            </div>
                            <button onClick={() => setIsSettingsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Basic Info */}
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900 mb-3">Basic Information</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Company Name</label>
                                        <input
                                            type="text"
                                            value={editingSettings.companyName}
                                            onChange={(e) => setEditingSettings({ ...editingSettings, companyName: e.target.value })}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Trust Page URL</label>
                                        <div className="flex items-center gap-2">
                                            <span className="text-sm text-slate-500">https://</span>
                                            <input
                                                type="text"
                                                value={editingSettings.publicPageUrl}
                                                onChange={(e) => setEditingSettings({ ...editingSettings, publicPageUrl: e.target.value })}
                                                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Welcome Message</label>
                                        <textarea
                                            value={editingSettings.customMessage}
                                            onChange={(e) => setEditingSettings({ ...editingSettings, customMessage: e.target.value })}
                                            rows={3}
                                            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Visibility Settings */}
                            <div>
                                <h3 className="text-sm font-semibold text-slate-900 mb-3">Visibility Settings</h3>
                                <div className="space-y-3">
                                    <label className="flex items-center justify-between p-4 bg-slate-50 rounded-lg cursor-pointer">
                                        <div>
                                            <p className="text-sm font-medium text-slate-700">Enable Public Trust Page</p>
                                            <p className="text-xs text-slate-500">Make your trust page accessible to visitors</p>
                                        </div>
                                        <button
                                            onClick={() => setEditingSettings({ ...editingSettings, publicPageEnabled: !editingSettings.publicPageEnabled })}
                                            className={`w-12 h-6 rounded-full transition-colors relative ${editingSettings.publicPageEnabled ? 'bg-emerald-500' : 'bg-slate-300'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${editingSettings.publicPageEnabled ? 'left-7' : 'left-1'}`}></div>
                                        </button>
                                    </label>

                                    <label className="flex items-center justify-between p-4 bg-slate-50 rounded-lg cursor-pointer">
                                        <div>
                                            <p className="text-sm font-medium text-slate-700">Require NDA</p>
                                            <p className="text-xs text-slate-500">Request NDA before sharing sensitive documents</p>
                                        </div>
                                        <button
                                            onClick={() => setEditingSettings({ ...editingSettings, ndaRequired: !editingSettings.ndaRequired })}
                                            className={`w-12 h-6 rounded-full transition-colors relative ${editingSettings.ndaRequired ? 'bg-emerald-500' : 'bg-slate-300'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${editingSettings.ndaRequired ? 'left-7' : 'left-1'}`}></div>
                                        </button>
                                    </label>

                                    <label className="flex items-center justify-between p-4 bg-slate-50 rounded-lg cursor-pointer">
                                        <div>
                                            <p className="text-sm font-medium text-slate-700">Show Certifications</p>
                                            <p className="text-xs text-slate-500">Display your active certifications</p>
                                        </div>
                                        <button
                                            onClick={() => setEditingSettings({ ...editingSettings, showCertifications: !editingSettings.showCertifications })}
                                            className={`w-12 h-6 rounded-full transition-colors relative ${editingSettings.showCertifications ? 'bg-emerald-500' : 'bg-slate-300'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${editingSettings.showCertifications ? 'left-7' : 'left-1'}`}></div>
                                        </button>
                                    </label>

                                    <label className="flex items-center justify-between p-4 bg-slate-50 rounded-lg cursor-pointer">
                                        <div>
                                            <p className="text-sm font-medium text-slate-700">Show Policies</p>
                                            <p className="text-xs text-slate-500">Display your security policies</p>
                                        </div>
                                        <button
                                            onClick={() => setEditingSettings({ ...editingSettings, showPolicies: !editingSettings.showPolicies })}
                                            className={`w-12 h-6 rounded-full transition-colors relative ${editingSettings.showPolicies ? 'bg-emerald-500' : 'bg-slate-300'}`}
                                        >
                                            <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${editingSettings.showPolicies ? 'left-7' : 'left-1'}`}></div>
                                        </button>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3 sticky bottom-0">
                            <button onClick={() => setIsSettingsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                                Cancel
                            </button>
                            <button onClick={handleSaveSettings} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors">
                                Save Settings
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Add Certification Modal */}
            {isAddCertModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <h2 className="text-lg font-bold text-slate-900">Add Certification</h2>
                            <button onClick={() => setIsAddCertModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Certification Name *</label>
                                <input
                                    type="text"
                                    value={newCert.name}
                                    onChange={(e) => setNewCert({ ...newCert, name: e.target.value })}
                                    placeholder="e.g., SOC 2 Type II, ISO 27001"
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Valid Until</label>
                                <input
                                    type="date"
                                    value={newCert.validUntil}
                                    onChange={(e) => setNewCert({ ...newCert, validUntil: e.target.value })}
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Issued By</label>
                                <input
                                    type="text"
                                    value={newCert.issuedBy}
                                    onChange={(e) => setNewCert({ ...newCert, issuedBy: e.target.value })}
                                    placeholder="e.g., Deloitte, BSI Group"
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                            <button onClick={() => setIsAddCertModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">
                                Cancel
                            </button>
                            <button onClick={handleAddCertification} className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors">
                                Add Certification
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Preview Modal */}
            {isPreviewModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] overflow-y-auto">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center sticky top-0 bg-white z-10">
                            <div className="flex items-center gap-3">
                                <span className="px-2 py-1 bg-amber-100 text-amber-700 text-xs font-medium rounded">Preview</span>
                                <span className="text-sm text-slate-500">https://{settings.publicPageUrl}</span>
                            </div>
                            <button onClick={() => setIsPreviewModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        {/* Preview Content - What visitors will see */}
                        <div className="bg-gradient-to-b from-slate-50 to-white">
                            {/* Header */}
                            <div className="px-12 py-16 text-center border-b border-slate-100">
                                <div className="w-16 h-16 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-6">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-indigo-600"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
                                </div>
                                <h1 className="text-3xl font-bold text-slate-900">{settings.companyName} Trust Center</h1>
                                <p className="text-slate-600 mt-4 max-w-2xl mx-auto">{settings.customMessage}</p>
                            </div>

                            {/* Certifications */}
                            {settings.showCertifications && (
                                <div className="px-12 py-10">
                                    <h2 className="text-xl font-bold text-slate-900 mb-6">Our Certifications</h2>
                                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                        {certifications.filter(c => c.status === 'active').map(cert => (
                                            <div key={cert.id} className="bg-white p-6 rounded-xl border border-slate-200 text-center">
                                                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600"><path d="M20 6 9 17l-5-5" /></svg>
                                                </div>
                                                <h3 className="text-sm font-bold text-slate-900">{cert.name}</h3>
                                                <p className="text-xs text-slate-500 mt-1">Valid until {new Date(cert.validUntil).toLocaleDateString()}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Security Practices */}
                            <div className="px-12 py-10 bg-slate-50">
                                <h2 className="text-xl font-bold text-slate-900 mb-6">Security & Compliance</h2>
                                <div className="grid md:grid-cols-3 gap-6">
                                    <div className="bg-white p-6 rounded-xl border border-slate-200">
                                        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-blue-600"><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                                        </div>
                                        <h3 className="font-semibold text-slate-900">Data Encryption</h3>
                                        <p className="text-sm text-slate-600 mt-2">All data is encrypted at rest and in transit using AES-256 and TLS 1.3</p>
                                    </div>
                                    <div className="bg-white p-6 rounded-xl border border-slate-200">
                                        <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center mb-4">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-violet-600"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                                        </div>
                                        <h3 className="font-semibold text-slate-900">Access Control</h3>
                                        <p className="text-sm text-slate-600 mt-2">Role-based access control with multi-factor authentication</p>
                                    </div>
                                    <div className="bg-white p-6 rounded-xl border border-slate-200">
                                        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center mb-4">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600"><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M16 22H6a2 2 0 0 1-2-2V4c0-1.1.9-2 2-2h8l6 6v12a2 2 0 0 1-2 2z" /><path d="m9 15 2 2 4-4" /></svg>
                                        </div>
                                        <h3 className="font-semibold text-slate-900">Continuous Monitoring</h3>
                                        <p className="text-sm text-slate-600 mt-2">24/7 security monitoring with automated threat detection</p>
                                    </div>
                                </div>
                            </div>

                            {/* Request Documents */}
                            {settings.ndaRequired && (
                                <div className="px-12 py-10 border-t border-slate-100">
                                    <div className="bg-indigo-50 p-6 rounded-xl text-center">
                                        <h3 className="font-bold text-slate-900 mb-2">Need More Details?</h3>
                                        <p className="text-sm text-slate-600 mb-4">Request access to our detailed security documentation</p>
                                        <button className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700 transition-colors">
                                            Request Documents (NDA Required)
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Trust Center</h1>
                    <p className="text-slate-500 mt-1">Demonstrate your security posture to customers and prospects</p>
                </div>
                <button
                    onClick={() => setIsPreviewModalOpen(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /><polyline points="15 3 21 3 21 9" /><line x1="10" x2="21" y1="14" y2="3" /></svg>
                    View Public Trust Page
                </button>
            </div>

            {/* Hero Card */}
            <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl p-8 text-white">
                <div className="flex items-start gap-6">
                    <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-400"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
                    </div>
                    <div className="flex-1">
                        <h2 className="text-xl font-bold">Explore the Platform</h2>
                        <p className="text-slate-300 mt-1 text-sm">Built to power every GRC workflow.</p>
                        <p className="text-slate-400 mt-3 text-sm leading-relaxed max-w-2xl">
                            Your Trust Center showcases your organization&apos;s commitment to security and compliance.
                            Share certifications, security practices, and compliance documentation with stakeholders.
                        </p>
                    </div>
                </div>
            </div>

            {/* Features Grid - Clickable */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {features.map((feature, idx) => (
                    <div
                        key={idx}
                        onClick={() => router.push(feature.link)}
                        className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all cursor-pointer group"
                    >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${feature.color}`}>
                            {feature.icon}
                        </div>
                        <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{feature.title}</h3>
                        <p className="text-xs text-slate-500 mt-1">{feature.description}</p>
                    </div>
                ))}
            </div>

            {/* Certifications & Compliance */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-bold text-slate-900">Active Certifications</h3>
                        <button
                            onClick={() => setIsAddCertModalOpen(true)}
                            className="text-xs font-medium text-indigo-600 hover:text-indigo-700 flex items-center gap-1"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
                            Add
                        </button>
                    </div>
                    <div className="space-y-3">
                        {certifications.map((cert) => (
                            <div key={cert.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-lg group">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getStatusBadge(cert.status)}`}>
                                        {cert.status === 'active' ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
                                        ) : cert.status === 'pending' ? (
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                                        ) : (
                                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-slate-900">{cert.name}</p>
                                        <p className="text-xs text-slate-500">
                                            {cert.validUntil ? `Valid until ${new Date(cert.validUntil).toLocaleDateString()}` : 'Certification in progress'}
                                            {cert.issuedBy && ` • ${cert.issuedBy}`}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`text-xs font-medium px-3 py-1 rounded-full ${getStatusBadge(cert.status)}`}>
                                        {cert.status.charAt(0).toUpperCase() + cert.status.slice(1)}
                                    </span>
                                    <button
                                        onClick={() => handleRemoveCertification(cert.id)}
                                        className="p-1 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18" /><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" /><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" /></svg>
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-900 mb-4">Trust Page Customization</h3>
                    <div className="space-y-4">
                        <div className="p-4 bg-slate-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-slate-700">Public Trust Page</span>
                                <span className={`text-xs font-medium px-2 py-1 rounded ${settings.publicPageEnabled ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                                    {settings.publicPageEnabled ? 'Enabled' : 'Disabled'}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500">{settings.publicPageUrl}</p>
                        </div>
                        <div className="p-4 bg-slate-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-sm font-medium text-slate-700">NDA Required</span>
                                <span className={`text-xs font-medium px-2 py-1 rounded ${settings.ndaRequired ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-600'}`}>
                                    {settings.ndaRequired ? 'Required' : 'Optional'}
                                </span>
                            </div>
                            <p className="text-xs text-slate-500">Request NDA before sharing sensitive docs</p>
                        </div>
                        <button
                            onClick={() => {
                                setEditingSettings(settings);
                                setIsSettingsModalOpen(true);
                            }}
                            className="w-full px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors"
                        >
                            Configure Trust Page
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
