"use client";
import React from 'react';
import { Button, Input, Select } from '@/components/ui/form-elements';

interface InviteTeamModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export function InviteTeamModal({ isOpen, onClose }: InviteTeamModalProps) {
    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In a real app, you would call an API here
        alert('Invitation sent successfully!');
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                    <div>
                        <h3 className="text-lg font-bold text-slate-900">Invite Team Members</h3>
                        <p className="text-xs text-slate-500 mt-1">Add colleagues to your organization</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <Input
                        label="Email Address"
                        placeholder="colleague@company.com"
                        type="email"
                        required
                        autoFocus
                    />

                    <Select
                        label="Role"
                        options={[
                            { value: 'admin', label: 'System Admin (Full Access)' },
                            // Governance
                            { value: 'board_member', label: 'Board Member / Audit Committee' },
                            { value: 'ciso', label: 'Chief Information Security Officer (CISO)' },
                            // Audit Team
                            { value: 'audit_manager', label: 'Audit Manager' },
                            { value: 'internal_auditor', label: 'Internal Auditor' },
                            { value: 'external_auditor', label: 'External Auditor (Read-only)' },
                            // Security & Engineering
                            { value: 'security_lead', label: 'Security Lead' },
                            { value: 'security_engineer', label: 'Security Engineer' },
                            { value: 'network_engineer', label: 'Network Engineer' },
                            // Department Control Owners
                            { value: 'hr_manager', label: 'HR Manager' },
                            { value: 'finance_manager', label: 'Finance / Accounts Manager' },
                            { value: 'it_manager', label: 'IT Manager' },
                            { value: 'legal_counsel', label: 'Legal Counsel' }
                        ]}
                    />

                    <div className="pt-2 flex justify-end gap-3">
                        <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
                        <Button type="submit">Send Invitation</Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
