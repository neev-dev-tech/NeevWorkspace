'use client';

import { useState } from 'react';
import { createConsentRecord } from '@/actions/dpdp';
import { useToast } from '@/components/ui/toast';

export function AddConsentModal({ isOpen, onClose, organizationId }: { isOpen: boolean, onClose: () => void, organizationId: string }) {
    const { showToast } = useToast();
    const [formData, setFormData] = useState({
        dataPrincipal: '',
        purpose: 'Marketing',
        noticeVersion: 'v1.0'
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await createConsentRecord(formData, organizationId);
        if (res.success) {
            showToast('success', 'Consent recorded successfully');
            onClose();
        } else {
            showToast('error', 'Failed to record consent');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-[500px]">
                <h2 className="text-xl font-bold mb-4">Record New Consent</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Data Principal (Email/ID)</label>
                        <input
                            required
                            className="w-full border rounded-lg p-2"
                            value={formData.dataPrincipal}
                            onChange={(e) => setFormData({ ...formData, dataPrincipal: e.target.value })}
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Purpose of Processing</label>
                        <select
                            className="w-full border rounded-lg p-2"
                            value={formData.purpose}
                            onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                        >
                            <option>Marketing</option>
                            <option>Product Improvement</option>
                            <option>Core Service Delivery</option>
                            <option>Third Party Sharing</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Notice Version</label>
                        <input
                            className="w-full border rounded-lg p-2"
                            value={formData.noticeVersion}
                            onChange={(e) => setFormData({ ...formData, noticeVersion: e.target.value })}
                        />
                    </div>
                    <div className="flex justify-end gap-2 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Record Consent</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
