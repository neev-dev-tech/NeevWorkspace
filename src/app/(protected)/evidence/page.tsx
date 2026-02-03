'use client';

import { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useToast } from '@/components/ui/toast';
import { getEvidenceTasks, createEvidenceTask, uploadEvidenceFile } from '@/actions/evidence';
import { getControls } from '@/actions/controls';
import { format } from 'date-fns';

interface UploadedFile {
    id: string;
    name: string;
    size: number;
    type: string;
    path?: string;
    uploadedAt: string;
}

// Define specific status type for stronger typing
type TaskStatus = 'pending' | 'submitted' | 'approved' | 'rejected';

interface EvidenceTask {
    id: string;
    title: string;
    controlId: string;
    controlName: string;
    status: TaskStatus | string; // Allow string to handle API responses that might not perfectly match
    dueDate: string;
    assignee: string;
    type: 'manual' | 'automated';
    files?: UploadedFile[];
}

export default function EvidencePage() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [tasks, setTasks] = useState<EvidenceTask[]>([]);

    // Fix: properly type controls or stick to any if strictly needed, but avoid implicit any error
    const [controls, setControls] = useState<any[]>([]); // eslint-disable-line @typescript-eslint/no-explicit-any

    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<'all' | TaskStatus>('all');
    const [isModalOpen, setIsModalOpen] = useState(false);

    const [viewMode, setViewMode] = useState<'table' | 'timeline'>('table');

    // Quick upload state
    const [uploadingTaskId, setUploadingTaskId] = useState<string | null>(null);
    const inlineFileRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

    // Form state
    const [formData, setFormData] = useState({
        title: '',
        controlId: '',
        dueDate: ''
    });

    useEffect(() => {
        const fetchData = async () => {
            if (user?.organizationId) {
                const [tasksData, controlsData] = await Promise.all([
                    getEvidenceTasks(user.organizationId),
                    getControls(user.organizationId)
                ]);
                // Cast incoming data to expected type
                setTasks(tasksData as unknown as EvidenceTask[]);
                setControls(controlsData);
            }
            setLoading(false);
        };
        fetchData();
    }, [user]);

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user?.organizationId) return;

        const result = await createEvidenceTask(
            user.organizationId,
            {
                title: formData.title,
                controlId: formData.controlId,
                dueDate: new Date(formData.dueDate)
            },
            user
        );

        if (result.success) {
            showToast('success', 'Evidence task created');
            setIsModalOpen(false);
            setFormData({ title: '', controlId: '', dueDate: '' });
            // Refresh tasks
            const data = await getEvidenceTasks(user.organizationId);
            setTasks(data as unknown as EvidenceTask[]);
        } else {
            showToast('error', 'Failed to create task', result.error);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved': return 'bg-emerald-100 text-emerald-700';
            case 'rejected': return 'bg-red-100 text-red-700';
            case 'submitted': return 'bg-blue-100 text-blue-700';
            default: return 'bg-amber-100 text-amber-700';
        }
    };

    // Upload handlers
    const handleQuickUpload = async (taskId: string, files: FileList | null) => {
        if (!files || files.length === 0 || !user?.organizationId) return;

        setUploadingTaskId(taskId);
        const file = files[0]; // Handle one file for quick upload

        try {
            // In a real app, upload to S3/Blob storage here and get URL
            // Mocking URL for now
            const mockUrl = URL.createObjectURL(file);

            const result = await uploadEvidenceFile(
                user.organizationId,
                taskId,
                { name: file.name, size: file.size, url: mockUrl },
                user
            );

            if (result.success) {
                showToast('success', 'File uploaded successfully');
                const data = await getEvidenceTasks(user.organizationId);
                setTasks(data as unknown as EvidenceTask[]);
            } else {
                showToast('error', 'Upload failed', result.error);
            }
        } catch {
            showToast('error', 'Upload failed');
        } finally {
            setUploadingTaskId(null);
        }
    };

    const filteredTasks = tasks.filter(t => filter === 'all' || t.status === filter);

    // Timeline grouping
    const timelineEvents = tasks
        .flatMap(t => {
            const events = [];
            // Task Due Event
            if (t.dueDate) {
                events.push({
                    id: `due-${t.id}`,
                    date: t.dueDate,
                    type: 'due_date',
                    task: t,
                    description: `Due Date: ${t.title}`
                });
            }
            // Evidence Upload Events
            if (t.files) {
                t.files.forEach(f => {
                    events.push({
                        id: `upload-${f.id}`,
                        date: f.uploadedAt,
                        type: 'upload',
                        task: t,
                        file: f,
                        description: `Uploaded ${f.name}`
                    });
                });
            }
            return events;
        })
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    // Group by Month
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const groupedTimeline = timelineEvents.reduce((groups: any, event) => {
        try {
            const date = new Date(event.date);
            // Check for invalid date
            if (date.toString() === 'Invalid Date') return groups;

            const key = format(date, 'MMMM yyyy');
            if (!groups[key]) groups[key] = [];
            groups[key].push(event);
        } catch {
            // ignore invalid dates
        }
        return groups;
    }, {} as Record<string, typeof timelineEvents>);


    if (loading) return <div>Loading...</div>;

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto pb-10">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Evidence Tasks</h1>
                    <p className="text-slate-500 mt-1">Manage evidence collection for compliance controls</p>
                </div>
                <div className="flex gap-3">
                    {/* View Toggle */}
                    <div className="flex bg-slate-100 p-1 rounded-lg">
                        <button
                            onClick={() => setViewMode('table')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1.5 inline-block"><line x1="8" y1="6" x2="21" y2="6"></line><line x1="8" y1="12" x2="21" y2="12"></line><line x1="8" y1="18" x2="21" y2="18"></line><line x1="3" y1="6" x2="3.01" y2="6"></line><line x1="3" y1="12" x2="3.01" y2="12"></line><line x1="3" y1="18" x2="3.01" y2="18"></line></svg>
                            Table
                        </button>
                        <button
                            onClick={() => setViewMode('timeline')}
                            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${viewMode === 'timeline' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-1.5 inline-block"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                            Timeline
                        </button>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                    >
                        + Create Task
                    </button>
                </div>
            </div>

            {/* Content Switch */}
            {viewMode === 'table' ? (
                <>
                    {/* Filter Tabs */}
                    <div className="flex items-center gap-2">
                        {(['all', 'pending', 'submitted', 'approved', 'rejected'] as const).map(f => (
                            <button
                                key={f}
                                onClick={() => setFilter(f)}
                                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                                    }`}
                            >
                                {f.charAt(0).toUpperCase() + f.slice(1)}
                            </button>
                        ))}
                    </div>

                    {/* Table */}
                    <div className="bg-white rounded-xl border border-slate-100 overflow-hidden shadow-sm">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-100">
                                <tr>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Task</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Control</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Status</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Due Date</th>
                                    <th className="text-left px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Evidence</th>
                                    <th className="text-right px-6 py-4 text-xs font-semibold text-slate-600 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredTasks.map((task) => (
                                    <tr key={task.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4 font-medium text-slate-900">{task.title}</td>
                                        <td className="px-6 py-4 text-sm text-slate-600">{task.controlId}</td>
                                        <td className="px-6 py-4">
                                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${getStatusBadge(task.status)}`}>
                                                {task.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-slate-500">{task.dueDate}</td>
                                        <td className="px-6 py-4 text-sm text-slate-500">
                                            {task.files?.length || 0} files
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <input
                                                type="file"
                                                className="hidden"
                                                aria-label="Upload evidence"
                                                ref={el => { inlineFileRefs.current[task.id] = el; }}
                                                onChange={(e) => handleQuickUpload(task.id, e.target.files)}
                                            />
                                            <button
                                                onClick={() => inlineFileRefs.current[task.id]?.click()}
                                                className="text-indigo-600 hover:text-indigo-800 text-sm font-medium"
                                            >
                                                {uploadingTaskId === task.id ? 'Uploading...' : 'Upload'}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            ) : (
                /* Timeline View */
                <div className="space-y-8 max-w-3xl mx-auto">
                    {Object.entries(groupedTimeline).map(([month, events]) => (
                        <div key={month}>
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 sticky top-0 bg-slate-50/90 backdrop-blur py-2 z-10">{month}</h3>
                            <div className="border-l-2 border-slate-200 ml-3 space-y-8 pl-6 pb-2 relative">
                                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                                {(events as any[]).map((event) => (
                                    <div key={event.id} className="relative">
                                        <div className={`absolute -left-[31px] w-4 h-4 rounded-full border-2 ${event.type === 'upload' ? 'bg-emerald-500 border-emerald-100' : 'bg-slate-400 border-slate-100'
                                            }`}></div>

                                        <div className="bg-white p-4 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                                            <div className="flex justify-between items-start mb-2">
                                                <div>
                                                    <span className={`text-xs font-bold px-2 py-0.5 rounded uppercase ${event.type === 'upload' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                                                        }`}>
                                                        {event.type === 'upload' ? 'Evidence Upload' : 'Task Due'}
                                                    </span>
                                                    <h4 className="font-semibold text-slate-900 mt-1">{event.task.title}</h4>
                                                </div>
                                                <span className="text-xs text-slate-400 font-mono">
                                                    {format(new Date(event.date), 'MMM d, HH:mm')}
                                                </span>
                                            </div>

                                            <p className="text-sm text-slate-600 mb-3">{event.description}</p>

                                            <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-50 p-2 rounded-lg border border-slate-100">
                                                <span className="font-mono text-indigo-600 font-medium">{event.task.controlId}</span>
                                                <span>•</span>
                                                <span className="truncate max-w-[200px]">{event.task.controlName}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                    {timelineEvents.length === 0 && (
                        <div className="text-center py-10 text-slate-400">
                            No timeline events found.
                        </div>
                    )}
                </div>
            )}

            {/* Create Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
                    <div className="bg-white p-6 rounded-xl w-full max-w-md">
                        <h3 className="text-lg font-bold mb-4">New Evidence Task</h3>
                        <form onSubmit={handleCreateTask} className="space-y-4">
                            <input
                                className="w-full border p-2 rounded"
                                placeholder="Title"
                                value={formData.title}
                                onChange={e => setFormData({ ...formData, title: e.target.value })}
                                required
                                aria-label="Task title"
                            />
                            <select
                                className="w-full border p-2 rounded"
                                value={formData.controlId}
                                onChange={e => setFormData({ ...formData, controlId: e.target.value })}
                                aria-label="Select Control"
                            >
                                <option value="">Select Control</option>
                                {controls.map(c => <option key={c.id} value={c.id}>{c.controlCode} - {c.title}</option>)}
                            </select>
                            <input
                                type="date"
                                className="w-full border p-2 rounded"
                                value={formData.dueDate}
                                onChange={e => setFormData({ ...formData, dueDate: e.target.value })}
                                required
                                aria-label="Due Date"
                            />
                            <div className="flex justify-end gap-2">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-slate-600">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded">Create Task</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
