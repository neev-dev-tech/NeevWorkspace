'use client';

import { useState } from 'react';
import { generatePolicyDraft } from '@/actions/ai-policy';
import { Button } from '@/components/ui/button';
import { Input, Select } from '@/components/ui/form-elements';

interface PolicyGeneratorModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUseContent: (content: string) => void;
}

export function PolicyGeneratorModal({ isOpen, onClose, onUseContent }: PolicyGeneratorModalProps) {
    const [topic, setTopic] = useState('');
    const [framework, setFramework] = useState('ISO 27001');
    const [tone, setTone] = useState<'standard' | 'formal'>('standard');
    const [loading, setLoading] = useState(false);
    const [generatedContent, setGeneratedContent] = useState('');
    const [error, setError] = useState<string | null>(null);

    if (!isOpen) return null;

    const handleGenerate = async () => {
        if (!topic) {
            setError('Please enter a topic');
            return;
        }
        setLoading(true);
        setError(null);
        setGeneratedContent('');

        try {
            const result = await generatePolicyDraft(topic, framework, tone);
            if (result.success && result.content) {
                setGeneratedContent(result.content);
            } else {
                setError(result.error || 'Failed to generate content');
            }
        } catch {
            setError('An unexpected error occurred');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/50 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="px-6 py-5 border-b border-slate-100 bg-gradient-to-r from-emerald-50 to-teal-50 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center text-emerald-600">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-slate-900">AI Policy Generator</h2>
                            <p className="text-sm text-slate-500">Draft compliance policies in seconds</p>
                        </div>
                    </div>
                    <button onClick={onClose} aria-label="Close Modal" className="p-2 hover:bg-slate-100 rounded-full transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                    </button>
                </div>

                {/* Body */}
                <div className="p-6 overflow-y-auto flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <Input
                                label="Policy Topic"
                                placeholder="e.g. Access Control, Data Retention"
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                autoFocus
                            />
                        </div>
                        <div>
                            <Select
                                label="Framework Standard"
                                options={[
                                    { value: 'ISO 27001', label: 'ISO 27001' },
                                    { value: 'SOC 2', label: 'SOC 2' },
                                    { value: 'HIPAA', label: 'HIPAA' },
                                    { value: 'GDPR', label: 'GDPR' },
                                    { value: 'NIST CSF', label: 'NIST CSF' }
                                ]}
                                value={framework}
                                onChange={(e) => setFramework(e.target.value)}
                            />
                        </div>
                        <div>
                            <Select
                                label="Tone"
                                options={[
                                    { value: 'standard', label: 'Standard (Professional)' },
                                    { value: 'formal', label: 'Formal (Legalistic)' }
                                ]}
                                value={tone}
                                onChange={(e) => setTone(e.target.value as 'standard' | 'formal')}
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-200">
                            {error}
                        </div>
                    )}

                    {generatedContent && (
                        <div className="mt-2">
                            <label className="block text-sm font-medium text-slate-700 mb-2">Generated Draft</label>
                            <div className="w-full h-64 p-4 bg-slate-50 border border-slate-200 rounded-lg overflow-y-auto font-mono text-sm whitespace-pre-wrap">
                                {generatedContent}
                            </div>
                        </div>
                    )}

                    {!generatedContent && !loading && (
                        <div className="mt-8 text-center text-slate-400 py-10 border-2 border-dashed border-slate-200 rounded-xl">
                            <p>Enter details above and click Generate</p>
                        </div>
                    )}

                    {loading && (
                        <div className="mt-8 text-center py-10">
                            <div className="animate-spin w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                            <p className="text-slate-500">Drafting your policy...</p>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    {!generatedContent ? (
                        <Button
                            onClick={handleGenerate}
                            loading={loading}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                        >
                            Generate Draft
                        </Button>
                    ) : (
                        <>
                            <Button variant="secondary" onClick={handleGenerate} loading={loading}>
                                Regenerate
                            </Button>
                            <Button
                                onClick={() => {
                                    onUseContent(generatedContent);
                                    onClose();
                                }}
                                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                                Use This Draft
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
