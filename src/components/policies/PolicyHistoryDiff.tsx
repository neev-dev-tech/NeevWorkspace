'use client';

import { useState, useEffect } from 'react';
import * as Diff from 'diff';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { Loader2, History } from 'lucide-react';

interface PolicyHistory {
    id: string;
    version: string;
    content: string | null;
    changedAt: string;
    changeReason: string | null;
    editor: {
        fullName: string;
        email: string;
    } | null;
}

interface PolicyHistoryDiffProps {
    policyId: string;
    currentContent: string | null;
    currentVersion: string;
}

export function PolicyHistoryDiff({ policyId, currentContent, currentVersion }: PolicyHistoryDiffProps) {
    const [history, setHistory] = useState<PolicyHistory[]>([]);
    const [loading, setLoading] = useState(false);
    const [open, setOpen] = useState(false);
    const [selectedVersionId, setSelectedVersionId] = useState<string | null>(null);

    useEffect(() => {
        let mounted = true;
        if (open && history.length === 0) {
            setLoading(true);
            fetch(`/api/v1/policies/${policyId}/history`)
                .then(res => res.json())
                .then(data => {
                    if (mounted && data.data) setHistory(data.data);
                })
                .finally(() => {
                    if (mounted) setLoading(false)
                });
        }
        return () => { mounted = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open, policyId]); // Removed history.length to avoid loop, though condition handles it.

    const selectedHistory = history.find(h => h.id === selectedVersionId);

    // Compare current content against selected historical content
    const diff = selectedHistory && currentContent
        ? Diff.diffWords(selectedHistory.content || '', currentContent || '')
        : [];

    return (
        <>
            <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => setOpen(true)}
            >
                <History className="h-4 w-4" />
                History & Changes
            </Button>

            {open && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[200] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-4xl max-h-[85vh] shadow-2xl border border-slate-100 flex flex-col overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                            <h2 className="text-lg font-bold text-slate-900">Version History</h2>
                            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors" aria-label="Close modal">
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <div className="flex-1 overflow-hidden p-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
                                {/* List of Versions */}
                                <div className="md:col-span-1 border-r pr-4 overflow-y-auto">
                                    <h3 className="font-semibold mb-3 text-slate-700">Changes</h3>
                                    {loading ? (
                                        <div className="flex justify-center py-4">
                                            <Loader2 className="h-6 w-6 animate-spin text-indigo-600" />
                                        </div>
                                    ) : (
                                        <div className="space-y-2">
                                            {/* Current Version Header */}
                                            <div className="p-3 bg-slate-100 rounded border border-slate-200 text-sm">
                                                <div className="font-medium text-slate-900">Current: v{currentVersion}</div>
                                                <div className="text-xs text-muted-foreground">Now</div>
                                            </div>

                                            {history.map((record) => (
                                                <div
                                                    key={record.id}
                                                    onClick={() => setSelectedVersionId(record.id)}
                                                    className={`p-3 rounded border text-sm cursor-pointer transition-all ${selectedVersionId === record.id
                                                        ? 'border-indigo-500 bg-indigo-50 ring-1 ring-indigo-500'
                                                        : 'border-slate-200 hover:bg-slate-50'
                                                        }`}
                                                >
                                                    <div className="flex justify-between items-center mb-1">
                                                        <span className="font-medium text-slate-900">v{record.version}</span>
                                                        <span className="text-xs text-slate-500">
                                                            {format(new Date(record.changedAt), 'MMM d, yyyy')}
                                                        </span>
                                                    </div>
                                                    <div className="text-xs text-slate-600 line-clamp-2 mb-1.5">
                                                        {record.changeReason || 'No description'}
                                                    </div>
                                                    <div className="text-xs text-slate-400 flex items-center gap-1">
                                                        <span>by {record.editor?.fullName || 'Unknown'}</span>
                                                    </div>
                                                </div>
                                            ))}

                                            {history.length === 0 && (
                                                <div className="text-center text-sm text-slate-400 py-4 border-2 border-dashed rounded-lg">
                                                    No history found.
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Diff Viewer */}
                                <div className="md:col-span-2 overflow-y-auto h-full flex flex-col">
                                    <h3 className="font-semibold mb-3 text-slate-700">
                                        {selectedHistory ? (
                                            <span className="flex items-center gap-2">
                                                Comparing <span className="bg-slate-100 px-1.5 rounded text-slate-800">v{selectedHistory.version}</span>
                                                <span className="text-slate-400">→</span>
                                                <span className="bg-indigo-50 text-indigo-700 px-1.5 rounded">Current</span>
                                            </span>
                                        ) : 'Select a version to compare'}
                                    </h3>

                                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-sm font-mono whitespace-pre-wrap leading-relaxed flex-1 overflow-y-auto">
                                        {!selectedHistory ? (
                                            <div className="flex flex-col items-center justify-center h-full text-slate-400">
                                                <History className="h-8 w-8 mb-2 opacity-50" />
                                                <p>Select a past version to see what has changed.</p>
                                            </div>
                                        ) : (
                                            <div>
                                                {diff.map((part, index) => {
                                                    const color = part.added ? 'bg-green-100 text-green-800 px-0.5 rounded' :
                                                        part.removed ? 'bg-red-100 text-red-800 line-through decoration-red-400 px-0.5 rounded opacity-70' :
                                                            'text-slate-700';
                                                    return (
                                                        <span key={index} className={color}>
                                                            {part.value}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end">
                            <Button onClick={() => setOpen(false)} variant="outline">Close</Button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
