'use client';

import { useState, useRef } from 'react';
import { useToast } from '@/components/ui/toast';
import { useAuth } from '@/lib/auth-context';

interface VaultDocument {
    id: string;
    name: string;
    type: 'certificate' | 'policy' | 'report' | 'evidence';
    framework: string;
    uploadedBy: string;
    uploadedAt: string;
    expiresAt: string | null;
    size: string;
    shared: boolean;
    path?: string;
}

const mockDocuments: VaultDocument[] = [
    { id: '1', name: 'SOC 2 Type II Report 2024', type: 'certificate', framework: 'SOC 2', uploadedBy: 'Admin', uploadedAt: '2024-01-15', expiresAt: '2025-01-15', size: '2.4 MB', shared: true },
    { id: '2', name: 'ISO 27001 Certificate', type: 'certificate', framework: 'ISO 27001', uploadedBy: 'Admin', uploadedAt: '2024-02-01', expiresAt: '2027-02-01', size: '156 KB', shared: true },
    { id: '3', name: 'Information Security Policy v3.0', type: 'policy', framework: 'Multiple', uploadedBy: 'John Doe', uploadedAt: '2024-01-20', expiresAt: null, size: '890 KB', shared: false },
    { id: '4', name: 'Penetration Test Report Q4', type: 'report', framework: 'SOC 2', uploadedBy: 'External Auditor', uploadedAt: '2024-01-10', expiresAt: null, size: '4.2 MB', shared: true },
    { id: '5', name: 'Business Continuity Plan', type: 'policy', framework: 'ISO 27001', uploadedBy: 'Jane Smith', uploadedAt: '2023-12-15', expiresAt: null, size: '1.1 MB', shared: false },
];

const ACCEPTED_FILE_TYPES = {
    'Documents': ['.pdf', '.doc', '.docx', '.txt', '.rtf'],
    'Spreadsheets': ['.xls', '.xlsx', '.csv'],
    'Images': ['.png', '.jpg', '.jpeg', '.gif'],
    'Archives': ['.zip'],
};

const ALL_ACCEPTED = Object.values(ACCEPTED_FILE_TYPES).flat().join(',');

const FRAMEWORKS = ['SOC 2', 'ISO 27001', 'GDPR', 'HIPAA', 'PCI DSS', 'NIST', 'Multiple', 'Other'];

export default function VaultPage() {
    const { showToast } = useToast();
    const { user } = useAuth();
    const [documents, setDocuments] = useState<VaultDocument[]>(mockDocuments);
    const [filter, setFilter] = useState<'all' | 'certificate' | 'policy' | 'report' | 'evidence'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedDocument, setSelectedDocument] = useState<VaultDocument | null>(null);
    const [uploading, setUploading] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Upload form state
    const [uploadForm, setUploadForm] = useState({
        file: null as File | null,
        name: '',
        type: 'certificate' as 'certificate' | 'policy' | 'report' | 'evidence',
        framework: 'SOC 2',
        expiresAt: '',
        shared: false,
    });

    const filteredDocuments = documents.filter(d => {
        if (filter !== 'all' && d.type !== filter) return false;
        if (searchQuery && !d.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
        return true;
    });

    const stats = {
        total: documents.length,
        certificates: documents.filter(d => d.type === 'certificate').length,
        policies: documents.filter(d => d.type === 'policy').length,
        reports: documents.filter(d => d.type === 'report').length,
    };

    const getTypeBadge = (type: string) => {
        switch (type) {
            case 'certificate': return 'bg-emerald-100 text-emerald-700';
            case 'policy': return 'bg-blue-100 text-blue-700';
            case 'report': return 'bg-violet-100 text-violet-700';
            case 'evidence': return 'bg-amber-100 text-amber-700';
            default: return 'bg-slate-100 text-slate-600';
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'certificate':
                return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>;
            case 'policy':
                return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /></svg>;
            case 'report':
                return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M16 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v12a2 2 0 0 1-2 2z" /><path d="M12 18v-6" /><path d="m9 15 3 3 3-3" /></svg>;
            default:
                return <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /></svg>;
        }
    };

    const formatFileSize = (bytes: number) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setUploadForm(prev => ({
                ...prev,
                file,
                name: prev.name || file.name.replace(/\.[^/.]+$/, ''),
            }));
        }
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        if (file) {
            setUploadForm(prev => ({
                ...prev,
                file,
                name: prev.name || file.name.replace(/\.[^/.]+$/, ''),
            }));
        }
    };

    const handleUpload = async () => {
        if (!uploadForm.file) {
            showToast('error', 'Please select a file to upload');
            return;
        }

        if (!uploadForm.name.trim()) {
            showToast('error', 'Please enter a document name');
            return;
        }

        setUploading(true);

        try {
            const formData = new FormData();
            formData.append('files', uploadForm.file);
            formData.append('taskId', 'vault');
            formData.append('organizationId', user?.organizationId || 'default');

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            });

            const result = await response.json();

            if (result.success && result.files.length > 0) {
                const newDoc: VaultDocument = {
                    id: result.files[0].id,
                    name: uploadForm.name,
                    type: uploadForm.type,
                    framework: uploadForm.framework,
                    uploadedBy: user?.email || 'Current User',
                    uploadedAt: new Date().toISOString().split('T')[0],
                    expiresAt: uploadForm.expiresAt || null,
                    size: formatFileSize(uploadForm.file.size),
                    shared: uploadForm.shared,
                    path: result.files[0].path,
                };

                setDocuments(prev => [newDoc, ...prev]);
                setIsUploadModalOpen(false);
                setUploadForm({
                    file: null,
                    name: '',
                    type: 'certificate',
                    framework: 'SOC 2',
                    expiresAt: '',
                    shared: false,
                });
                showToast('success', 'Document uploaded successfully');
            } else {
                showToast('error', result.error || 'Upload failed');
            }
        } catch (error) {
            console.error('Upload error:', error);
            showToast('error', 'Failed to upload document');
        } finally {
            setUploading(false);
        }
    };

    const handleViewDocument = (doc: VaultDocument) => {
        setSelectedDocument(doc);
        setIsViewModalOpen(true);
    };

    const handleDeleteDocument = (docId: string) => {
        setDocuments(prev => prev.filter(d => d.id !== docId));
        showToast('success', 'Document deleted');
    };

    const handleToggleShare = (docId: string) => {
        setDocuments(prev => prev.map(d =>
            d.id === docId ? { ...d, shared: !d.shared } : d
        ));
        showToast('success', 'Sharing settings updated');
    };

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto">
            {/* Upload Modal */}
            {isUploadModalOpen && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-xl shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-indigo-50 to-slate-50 flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">Upload Document</h2>
                                <p className="text-xs text-slate-500 mt-0.5">Add a compliance document to the vault</p>
                            </div>
                            <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-5">
                            {/* Drop Zone */}
                            <div
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                                onClick={() => fileInputRef.current?.click()}
                                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${isDragging
                                    ? 'border-indigo-500 bg-indigo-50'
                                    : uploadForm.file
                                        ? 'border-emerald-300 bg-emerald-50'
                                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                    }`}
                            >
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept={ALL_ACCEPTED}
                                    onChange={handleFileSelect}
                                    className="hidden"
                                />
                                {uploadForm.file ? (
                                    <div className="flex items-center justify-center gap-3">
                                        <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-emerald-600"><path d="M20 6 9 17l-5-5" /></svg>
                                        </div>
                                        <div className="text-left">
                                            <p className="text-sm font-medium text-slate-900">{uploadForm.file.name}</p>
                                            <p className="text-xs text-slate-500">{formatFileSize(uploadForm.file.size)}</p>
                                        </div>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); setUploadForm(prev => ({ ...prev, file: null })); }}
                                            className="p-1 hover:bg-slate-100 rounded"
                                        >
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                                        </button>
                                    </div>
                                ) : (
                                    <>
                                        <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-slate-400"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                                        </div>
                                        <p className="text-sm text-slate-600">
                                            <span className="font-medium text-indigo-600">Click to upload</span> or drag and drop
                                        </p>
                                        <p className="text-xs text-slate-400 mt-1">PDF, DOC, XLS, PNG, JPG (max 50MB)</p>
                                    </>
                                )}
                            </div>

                            {/* Document Name */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Document Name *</label>
                                <input
                                    type="text"
                                    value={uploadForm.name}
                                    onChange={(e) => setUploadForm(prev => ({ ...prev, name: e.target.value }))}
                                    placeholder="e.g., SOC 2 Type II Report 2024"
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                            </div>

                            {/* Type & Framework */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Document Type *</label>
                                    <select
                                        value={uploadForm.type}
                                        onChange={(e) => setUploadForm(prev => ({ ...prev, type: e.target.value as any }))}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    >
                                        <option value="certificate">Certificate</option>
                                        <option value="policy">Policy</option>
                                        <option value="report">Report</option>
                                        <option value="evidence">Evidence</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Framework</label>
                                    <select
                                        value={uploadForm.framework}
                                        onChange={(e) => setUploadForm(prev => ({ ...prev, framework: e.target.value }))}
                                        className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                    >
                                        {FRAMEWORKS.map(f => <option key={f} value={f}>{f}</option>)}
                                    </select>
                                </div>
                            </div>

                            {/* Expiry Date */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">Expiry Date (optional)</label>
                                <input
                                    type="date"
                                    value={uploadForm.expiresAt}
                                    onChange={(e) => setUploadForm(prev => ({ ...prev, expiresAt: e.target.value }))}
                                    className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                                />
                            </div>

                            {/* Share Toggle */}
                            <label className="flex items-center gap-3 p-4 bg-slate-50 rounded-lg cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={uploadForm.shared}
                                    onChange={(e) => setUploadForm(prev => ({ ...prev, shared: e.target.checked }))}
                                    className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500"
                                />
                                <div>
                                    <p className="text-sm font-medium text-slate-700">Share on Trust Page</p>
                                    <p className="text-xs text-slate-500">Make this document visible on your public trust page</p>
                                </div>
                            </label>
                        </div>

                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                            <button
                                onClick={() => setIsUploadModalOpen(false)}
                                className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUpload}
                                disabled={uploading || !uploadForm.file}
                                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2"
                            >
                                {uploading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                                        Upload Document
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* View Document Modal */}
            {isViewModalOpen && selectedDocument && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100] p-4">
                    <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-slate-100 overflow-hidden">
                        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                            <div className="flex items-center gap-3">
                                <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getTypeBadge(selectedDocument.type)}`}>
                                    {getTypeIcon(selectedDocument.type)}
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900">{selectedDocument.name}</h2>
                                    <p className="text-xs text-slate-500">{selectedDocument.framework} • {selectedDocument.size}</p>
                                </div>
                            </div>
                            <button onClick={() => setIsViewModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-medium text-slate-500 uppercase">Uploaded By</p>
                                    <p className="text-sm text-slate-900 mt-1">{selectedDocument.uploadedBy}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-medium text-slate-500 uppercase">Upload Date</p>
                                    <p className="text-sm text-slate-900 mt-1">{selectedDocument.uploadedAt}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-medium text-slate-500 uppercase">Expiry Date</p>
                                    <p className="text-sm text-slate-900 mt-1">{selectedDocument.expiresAt || 'No expiry'}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-lg">
                                    <p className="text-xs font-medium text-slate-500 uppercase">Sharing Status</p>
                                    <p className="text-sm text-slate-900 mt-1">{selectedDocument.shared ? 'Shared publicly' : 'Private'}</p>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg">
                                <span className="text-sm font-medium text-slate-700">Share on Trust Page</span>
                                <button
                                    onClick={() => {
                                        handleToggleShare(selectedDocument.id);
                                        setSelectedDocument(prev => prev ? { ...prev, shared: !prev.shared } : null);
                                    }}
                                    className={`w-12 h-6 rounded-full transition-colors relative ${selectedDocument.shared ? 'bg-emerald-500' : 'bg-slate-300'
                                        }`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${selectedDocument.shared ? 'left-7' : 'left-1'
                                        }`}></div>
                                </button>
                            </div>
                        </div>

                        <div className="px-6 py-4 border-t border-slate-100 bg-slate-50/50 flex justify-between">
                            <button
                                onClick={() => {
                                    handleDeleteDocument(selectedDocument.id);
                                    setIsViewModalOpen(false);
                                }}
                                className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            >
                                Delete
                            </button>
                            <div className="flex gap-2">
                                {selectedDocument.path && (
                                    <a
                                        href={selectedDocument.path}
                                        download={selectedDocument.name}
                                        className="px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors flex items-center gap-2"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                                        Download
                                    </a>
                                )}
                                <button
                                    onClick={() => setIsViewModalOpen(false)}
                                    className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Trust Vault</h1>
                    <p className="text-slate-500 mt-1">Securely store and share compliance documents</p>
                </div>
                <button
                    onClick={() => setIsUploadModalOpen(true)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors shadow-sm"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></svg>
                    Upload Document
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Documents</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{stats.total}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Certificates</p>
                    <p className="text-3xl font-bold text-emerald-600 mt-1">{stats.certificates}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Policies</p>
                    <p className="text-3xl font-bold text-blue-600 mt-1">{stats.policies}</p>
                </div>
                <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm">
                    <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Reports</p>
                    <p className="text-3xl font-bold text-violet-600 mt-1">{stats.reports}</p>
                </div>
            </div>

            {/* Search & Filter */}
            <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-100">
                <div className="flex-1 relative">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                    <input
                        type="text"
                        placeholder="Search documents..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none"
                    />
                </div>
                <div className="flex gap-2">
                    {(['all', 'certificate', 'policy', 'report'] as const).map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${filter === f
                                ? 'bg-slate-900 text-white'
                                : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                                }`}
                        >
                            {f.charAt(0).toUpperCase() + f.slice(1)}{f === 'all' ? '' : 's'}
                        </button>
                    ))}
                </div>
            </div>

            {/* Documents Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDocuments.map((doc) => (
                    <div key={doc.id} className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                        <div className="flex items-start gap-4">
                            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getTypeBadge(doc.type)}`}>
                                {getTypeIcon(doc.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <h3 className="text-sm font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">{doc.name}</h3>
                                <p className="text-xs text-slate-500 mt-1">{doc.framework} • {doc.size}</p>
                            </div>
                            {doc.shared && (
                                <span className="text-[10px] font-medium px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded">Shared</span>
                            )}
                        </div>
                        <div className="mt-4 pt-4 border-t border-slate-50 flex items-center justify-between">
                            <div className="text-xs text-slate-400">
                                <span>Uploaded {doc.uploadedAt}</span>
                                {doc.expiresAt && <span className="ml-2">• Expires {doc.expiresAt}</span>}
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => handleViewDocument(doc)}
                                    className="text-indigo-600 text-xs font-medium hover:underline"
                                >
                                    View
                                </button>
                                {doc.path && (
                                    <a
                                        href={doc.path}
                                        download={doc.name}
                                        className="text-slate-500 text-xs font-medium hover:underline"
                                    >
                                        Download
                                    </a>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredDocuments.length === 0 && (
                <div className="p-16 text-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-4 text-slate-300"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /></svg>
                    <p className="text-sm font-medium">No documents found</p>
                    <p className="text-xs mt-1">Upload your first document to the vault</p>
                    <button
                        onClick={() => setIsUploadModalOpen(true)}
                        className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                        Upload Document
                    </button>
                </div>
            )}
        </div>
    );
}
