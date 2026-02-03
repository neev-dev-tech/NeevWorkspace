'use client';

import { useState } from 'react';
import { createDSRRequest } from '@/actions/dpdp';
import { useToast } from '@/components/ui/toast';

interface AddDSRModalProps {
    isOpen: boolean;
    onClose: () => void;
    organizationId: string;
}

export function AddDSRModal({ isOpen, onClose, organizationId }: AddDSRModalProps) {
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        type: 'ACCESS',
        dataPrincipal: '',
        description: ''
    });

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const result = await createDSRRequest(formData, organizationId);

        if (result.success) {
            showToast('success', "DSR Request Created", `Request for ${formData.dataPrincipal} has been logged.`);
            onClose();
            setFormData({ type: 'ACCESS', dataPrincipal: '', description: '' });
        } else {
            showToast('error', "Error", "Failed to create request: " + result.error);
        }
        setLoading(false);
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl p-6 w-[500px] shadow-2xl">
                <h2 className="text-xl font-bold mb-4">Log DSR Request</h2>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-1">Request Type</label>
                        <select
                            className="w-full border rounded-lg p-2 bg-white"
                            value={formData.type}
                            onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                        >
                            <option value="ACCESS">Access Request</option>
                            <option value="CORRECTION">Correction Request</option>
                            <option value="ERASURE">Erasure Request</option>
                            <option value="GRIEVANCE">Grievance / Complaint</option>
                            <option value="REVOCATION">Consent Revocation</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Data Principal (Name/ID)</label>
                        <input
                            required
                            className="w-full border rounded-lg p-2"
                            value={formData.dataPrincipal}
                            onChange={(e) => setFormData({ ...formData, dataPrincipal: e.target.value })}
                            placeholder="e.g. John Doe or User ID 123"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">Request Description</label>
                        <textarea
                            required
                            className="w-full border rounded-lg p-2 h-24"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Details of the request..."
                        />
                    </div>

                    <div className="flex justify-end gap-2 mt-6">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-slate-600 hover:bg-slate-50 rounded-lg">Cancel</button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
                        >
                            {loading ? 'Creating...' : 'Log Request'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
