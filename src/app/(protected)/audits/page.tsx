'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getAudits, createAudit } from '@/actions/audits';

export default function AuditsPage() {
    const { user } = useAuth();
    const [audits, setAudits] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);

    // Form
    const [title, setTitle] = useState('');
    const [type, setType] = useState('EXTERNAL_CERTIFICATION');
    const [startDate, setStartDate] = useState('');

    const fetchData = async () => {
        if (user?.organizationId) {
            const data = await getAudits(user.organizationId);
            setAudits(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.organizationId) return;

        const res = await createAudit(user.organizationId, {
            title,
            type,
            status: 'PLANNING',
            startDate: new Date(startDate)
        });

        if (res.success) {
            setIsModalOpen(false);
            setTitle('');
            fetchData();
        } else {
            alert('Failed to create audit');
        }
    };

    if (loading) return <div>Loading audits...</div>;

    return (
        <div className="space-y-6 relative">
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-96 shadow-xl">
                        <h3 className="font-bold text-lg mb-4">New Audit Engagement</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium">Title</label>
                                <input className="input w-full border p-2 rounded" placeholder="e.g. SOC2 Type II 2026" value={title} onChange={e => setTitle(e.target.value)} required />
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Type</label>
                                <select className="w-full border p-2 rounded" value={type} onChange={e => setType(e.target.value)}>
                                    <option value="EXTERNAL_CERTIFICATION">External Certification</option>
                                    <option value="INTERNAL_READINESS">Internal Readiness</option>
                                    <option value="SURVEILLANCE">Surveillance</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium">Start Date</label>
                                <input type="date" className="input w-full border p-2 rounded" value={startDate} onChange={e => setStartDate(e.target.value)} required />
                            </div>
                            <div className="flex gap-2 justify-end mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="btn btn-ghost text-sm">Cancel</button>
                                <button type="submit" className="btn btn-primary bg-indigo-600 text-white px-4 py-2 rounded">Start Audit</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Audits</h1>
                    <p className="text-gray-500">Manage external and internal audit engagements.</p>
                </div>
                <button onClick={() => setIsModalOpen(true)} className="btn btn-primary bg-indigo-600 text-white px-4 py-2 rounded">New Audit</button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {audits.map((a) => (
                    <div key={a.id} className="card bg-white p-6 shadow-sm border border-slate-200">
                        <div className="flex justify-between items-start mb-4">
                            <div>
                                <h3 className="text-lg font-bold text-gray-900">{a.title}</h3>
                                <p className="text-sm text-gray-500">{new Date(a.startDate).toLocaleDateString()} - {a.endDate ? new Date(a.endDate).toLocaleDateString() : 'Ongoing'}</p>
                            </div>
                            <span className={`px-2 py-1 rounded text-xs font-bold 
                        ${a.status === 'PLANNING' ? 'bg-gray-100 text-gray-800' :
                                    a.status === 'FIELDWORK' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                {a.status}
                            </span>
                        </div>
                        <div className="flex justify-between items-center mt-4">
                            <span className="text-xs font-mono bg-slate-50 px-2 py-1 rounded border border-slate-100 text-slate-500">{a.type}</span>
                            <button className="text-indigo-600 text-sm font-medium hover:underline">View Dashboard</button>
                        </div>
                    </div>
                ))}
                {audits.length === 0 && (
                    <div className="col-span-2 p-12 text-center text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">
                        No active audits.
                    </div>
                )}
            </div>
        </div>
    );
}
