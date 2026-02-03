'use client';

import { useEffect, useState } from 'react';
import { Report, REPORT_TYPE_LABELS, REPORT_STATUS_COLORS } from '@/types/reports';
import { Loader2, X } from 'lucide-react';

interface ReportViewerProps {
  reportId: string;
  onClose: () => void;
}

export function ReportViewer({ reportId, onClose }: ReportViewerProps) {
  const [report, setReport] = useState<Report | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`/api/reports/${reportId}`, {
          headers: { 'Content-Type': 'application/json' },
        });

        if (!response.ok) throw new Error('Failed to load report');
        const data = await response.json();
        setReport(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An error occurred');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReport();
  }, [reportId]);

  if (isLoading) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-white" />
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-lg max-w-md w-full p-6">
          <p className="font-medium text-red-700">Error loading report</p>
          <p className="text-sm text-gray-600 mt-2">{error}</p>
          <button type="button"
            onClick={onClose}
            className="mt-4 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50"
          >
            Close
          </button>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-start">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900">{report.title}</h2>
              <p className="text-sm text-gray-500 mt-1">
                Generated {formatDate(report.generatedAt)}
              </p>
            </div>
            <button type="button"
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Metadata */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-500">Type</p>
                <p className="font-medium text-gray-900 mt-1">{REPORT_TYPE_LABELS[report.type]}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <span className={`inline-block mt-1 px-2 py-1 text-xs rounded font-medium ${REPORT_STATUS_COLORS[report.status]}`}>
                  {report.status}
                </span>
              </div>
              <div>
                <p className="text-sm text-gray-500">Period</p>
                <p className="font-medium text-gray-900 mt-1">{report.period || 'All Time'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Confidential</p>
                <p className="font-medium text-gray-900 mt-1">{report.isConfidential ? 'Yes' : 'No'}</p>
              </div>
            </div>

            {/* Report Content Sections */}
            {report.content.summary && (
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-4">Executive Summary</h3>
                {report.content.summary.compliance && (
                  <div className="mb-6">
                    <h4 className="font-semibold text-gray-900 mb-3">Compliance Overview</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      <div className="bg-blue-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Overall Score</p>
                        <p className="text-2xl font-bold text-blue-600 mt-1">
                          {report.content.summary.compliance.overallScore.toFixed(1)}%
                        </p>
                      </div>
                      <div className="bg-green-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Implemented</p>
                        <p className="text-2xl font-bold text-green-600 mt-1">
                          {report.content.summary.compliance.controlsImplemented}/
                          {report.content.summary.compliance.controlsTotal}
                        </p>
                      </div>
                      {Object.entries(report.content.summary.compliance.frameworks).map(
                        ([framework, score]) => (
                          <div key={framework} className="bg-purple-50 p-3 rounded-lg">
                            <p className="text-sm text-gray-600">{framework}</p>
                            <p className="text-2xl font-bold text-purple-600 mt-1">
                              {score.toFixed(1)}%
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {report.content.summary.risks && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Risk Overview</h4>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Total</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">{report.content.summary.risks.totalRisks}</p>
                      </div>
                      <div className="bg-red-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Critical</p>
                        <p className="text-2xl font-bold text-red-600 mt-1">{report.content.summary.risks.critical}</p>
                      </div>
                      <div className="bg-orange-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">High</p>
                        <p className="text-2xl font-bold text-orange-600 mt-1">{report.content.summary.risks.high}</p>
                      </div>
                      <div className="bg-yellow-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Medium</p>
                        <p className="text-2xl font-bold text-yellow-600 mt-1">{report.content.summary.risks.medium}</p>
                      </div>
                      <div className="bg-green-50 p-3 rounded-lg">
                        <p className="text-sm text-gray-600">Low</p>
                        <p className="text-2xl font-bold text-green-600 mt-1">{report.content.summary.risks.low}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {report.content.auditTrail && (
              <div className="border rounded-lg p-4">
                <h3 className="font-semibold text-lg text-gray-900 mb-4">Audit Trail (Last 10)</h3>
                <div className="space-y-2">
                  {report.content.auditTrail.slice(0, 10).map((entry) => (
                    <div key={entry.id} className="flex items-start justify-between p-2 border-b last:border-b-0">
                      <div>
                        <p className="font-medium text-sm text-gray-900">{entry.action}</p>
                        <p className="text-xs text-gray-500">by {entry.actor}</p>
                      </div>
                      <span className="text-xs text-gray-400">
                        {new Date(entry.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-white border-t p-6 flex justify-end gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
