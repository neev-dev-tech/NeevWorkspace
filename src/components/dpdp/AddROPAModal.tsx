'use client';

import { useState } from 'react';
import { createProcessingActivity } from '@/actions/dpdp';
import { useToast } from '@/components/ui/toast';

export function AddROPAModal({ isOpen, onClose, organizationId }: { isOpen: boolean, onClose: () => void, organizationId: string }) {
    const { showToast } = useToast();
    const [formData, setFormData] = useState({
        processName: '',
        purpose: '',
        dataCategories: '',
        lawfulBasis: 'Consent',
        dataRetention: '3 Years'
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await createProcessingActivity(formData, organizationId);
        if (res.success) {
            showToast('success', 'Activity added successfully');
            onClose();
        } else {
            showToast('error', 'Failed to add activity');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-[600px]">
                <h2 className="text-xl font-bold mb-4">Add Processing Activity (ROPA)</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Process Name</label>
                        <input
                            required
                            placeholder="e.g. Employee Payroll"
                            className="w-full border rounded-lg p-2"
                            value={formData.processName}
                            onChange={(e) => setFormData({ ...formData, processName: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Purpose</label>
                        <textarea
                            required
                            placeholder="Why are we processing this data?"
                            className="w-full border rounded-lg p-2 h-20"
                            value={formData.purpose}
                            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1">Lawful Basis</label>
                            <select
                                className="w-full border rounded-lg p-2"
                                value={formData.lawfulBasis}
                                onChange={(e) => setFormData({ ...formData, lawfulBasis: e.target.value })}
                            >
                                <option>Consent</option>
                                <option>Contractual Necessity</option>
                                <option>Legal Obligation</option>
                                <option>Legitimate Interest</option>
                                <option>Vital Interests</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1">Retention Period</label>
                            <input
                                className="w-full border rounded-lg p-2"
                                value={formData.dataRetention}
                                onChange={(e) => setFormData({ ...formData, dataRetention: e.target.value })}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Data Categories</label>
                        <input
                            placeholder='e.g. "Name, Address, Salary"'
                            className="w-full border rounded-lg p-2"
                            value={formData.dataCategories}
                            onChange={(e) => setFormData({ ...formData, dataCategories: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-end gap-2 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Add Activity</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
