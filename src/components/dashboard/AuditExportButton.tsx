'use client';

import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { getAuditExportData } from '@/actions/export';
import { useToast } from '@/components/ui/toast';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export default function AuditExportButton() {
    const { user } = useAuth();
    const { showToast } = useToast();
    const [loading, setLoading] = useState(false);

    const convertToCSV = (data: any[]) => {
        if (!data || data.length === 0) return '';
        const headers = Object.keys(data[0]);
        const csvRows = [
            headers.join(','), // Header row
            ...data.map(row =>
                headers.map(fieldName => {
                    const val = row[fieldName] ?? '';
                    // Escape quotes and wrap in quotes if contains comma
                    const stringVal = String(val).replace(/"/g, '""');
                    return `"${stringVal}"`;
                }).join(',')
            )
        ];
        return csvRows.join('\n');
    };

    const handleExport = async () => {
        if (!user?.organizationId) return;

        setLoading(true);
        try {
            const result = await getAuditExportData(user.organizationId);

            if (!result.success || !result.data) {
                showToast('error', result.error || 'Export failed');
                return;
            }

            const zip = new JSZip();
            const dateStr = new Date().toISOString().split('T')[0];

            // Add CSVs to Zip
            zip.file(`Policies_${dateStr}.csv`, convertToCSV(result.data.policies));
            zip.file(`Controls_${dateStr}.csv`, convertToCSV(result.data.controls));
            zip.file(`Evidence_Log_${dateStr}.csv`, convertToCSV(result.data.evidence));
            zip.file(`Audit_Trail_${dateStr}.csv`, convertToCSV(result.data.auditLogs));
            zip.file(`Risk_Register_${dateStr}.csv`, convertToCSV(result.data.risks));

            // Generate Blob
            const content = await zip.generateAsync({ type: 'blob' });

            // Download
            saveAs(content, `Compliance_Audit_Pack_${dateStr}.zip`);

            showToast('success', 'Audit Pack downloaded successfully');

        } catch (error) {
            console.error('Export error:', error);
            showToast('error', 'Failed to generate export');
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            onClick={handleExport}
            disabled={loading}
            className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors border shadow-sm ${loading
                    ? 'bg-slate-50 text-slate-400 border-slate-200 cursor-wait'
                    : 'bg-white text-indigo-700 border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300'
                }`}
        >
            {loading ? (
                <>
                    <svg className="animate-spin h-4 w-4 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating...
                </>
            ) : (
                <>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" x2="12" y1="15" y2="3" /></svg>
                    Download Audit Pack
                </>
            )}
        </button>
    );
}
