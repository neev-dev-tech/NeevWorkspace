'use client';

import { useState } from 'react';
import { GenerateReportRequest, ReportType, REPORT_TYPE_LABELS } from '@/types/reports';
import { Loader2, FileText, X } from 'lucide-react';

interface ReportGeneratorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function ReportGenerator({ open, onOpenChange, onSuccess }: ReportGeneratorProps) {
  const [reportType, setReportType] = useState<ReportType>('EXECUTIVE_SUMMARY');
  const [title, setTitle] = useState('');
  const [period, setPeriod] = useState('current');
  const [isConfidential, setIsConfidential] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateReport = async () => {
    try {
      setError(null);
      setIsLoading(true);

      const payload: GenerateReportRequest = {
        type: reportType,
        title: title || REPORT_TYPE_LABELS[reportType],
        period: period !== 'all' ? period : undefined,
        isConfidential,
      };

      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error('Failed to generate report');

      onOpenChange(false);
      resetForm();
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setReportType('EXECUTIVE_SUMMARY');
    setTitle('');
    setPeriod('current');
    setIsConfidential(false);
    setError(null);
  };

  const handleOpenChange = (newOpen: boolean) => {
    if (!newOpen) resetForm();
    onOpenChange(newOpen);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-lg w-full p-6">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            <h2 className="text-lg font-bold text-gray-900">Generate Report</h2>
          </div>
          <button type="button" onClick={() => handleOpenChange(false)} className="text-gray-400 hover:text-gray-600">
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-4">
          Create a new report to analyze your compliance and risk posture.
        </p>

        <div className="space-y-4">
          {/* Report Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as ReportType)}
              disabled={isLoading}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="EXECUTIVE_SUMMARY">{REPORT_TYPE_LABELS.EXECUTIVE_SUMMARY}</option>
              <option value="COMPLIANCE_STATUS">{REPORT_TYPE_LABELS.COMPLIANCE_STATUS}</option>
              <option value="RISK_ASSESSMENT">{REPORT_TYPE_LABELS.RISK_ASSESSMENT}</option>
              <option value="AUDIT_TRAIL">{REPORT_TYPE_LABELS.AUDIT_TRAIL}</option>
            </select>
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Report Title (Optional)</label>
            <input
              type="text"
              placeholder={REPORT_TYPE_LABELS[reportType]}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={isLoading}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Period */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Period</label>
            <select
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
              disabled={isLoading}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="current">Current Period</option>
              <option value="last-month">Last Month</option>
              <option value="last-quarter">Last Quarter</option>
              <option value="year-to-date">Year to Date</option>
              <option value="all">All Time</option>
            </select>
          </div>

          {/* Confidential */}
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="confidential"
              checked={isConfidential}
              onChange={(e) => setIsConfidential(e.target.checked)}
              disabled={isLoading}
              className="rounded"
            />
            <label htmlFor="confidential" className="text-sm text-gray-700 cursor-pointer">
              Mark as Confidential
            </label>
          </div>

          {/* Error Message */}
          {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</div>}
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2 mt-6">
          <button type="button"
            onClick={() => handleOpenChange(false)}
            disabled={isLoading}
            className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50 disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
          <button type="button"
            onClick={handleGenerateReport}
            disabled={isLoading}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm hover:bg-indigo-700 disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
            {isLoading ? 'Generating...' : 'Generate Report'}
          </button>
        </div>
      </div>
    </div>
  );
}
