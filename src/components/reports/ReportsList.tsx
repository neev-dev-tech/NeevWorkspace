'use client';

import { useEffect, useState } from 'react';
import { Report, ReportType, ReportStatus, REPORT_TYPE_LABELS, REPORT_STATUS_COLORS } from '@/types/reports';
import { Loader2, Eye, Trash2, CheckCircle } from 'lucide-react';

interface ReportsListProps {
  refreshTrigger?: number;
  onReportSelect?: (report: Report) => void;
}

export function ReportsList({ refreshTrigger = 0, onReportSelect }: ReportsListProps) {
  const [reports, setReports] = useState<Report[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<ReportType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<ReportStatus | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchReports = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await fetch('/api/reports', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) throw new Error('Failed to fetch reports');
      const data = await response.json();
      setReports(Array.isArray(data) ? data : data.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setReports([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [refreshTrigger]);

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      setIsDeleting(true);
      const response = await fetch(`/api/reports/${deleteId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error('Failed to delete report');
      setReports((prev) => prev.filter((r) => r.id !== deleteId));
      setDeleteId(null);
    } catch (err) {
      console.error('Delete error:', err);
    } finally {
      setIsDeleting(false);
    }
  };

  const handleFinalize = async (id: string) => {
    try {
      const response = await fetch(`/api/reports/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'FINALIZED' }),
      });
      if (!response.ok) throw new Error('Failed to finalize report');
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: 'FINALIZED' as ReportStatus } : r))
      );
    } catch (err) {
      console.error('Finalize error:', err);
    }
  };

  const filteredReports = reports.filter((report) => {
    const matchesType = filterType === 'all' || report.type === filterType;
    const matchesStatus = filterStatus === 'all' || report.status === filterStatus;
    const matchesSearch =
      report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      report.description?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesType && matchesStatus && matchesSearch;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4 text-red-700">
        <p className="font-medium">Error loading reports</p>
        <p className="text-sm">{error}</p>
        <button type="button" onClick={fetchReports} className="mt-2 px-3 py-1 bg-white border border-red-200 text-red-700 rounded text-sm hover:bg-red-50">
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search reports..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as ReportType | 'all')}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Types</option>
          <option value="EXECUTIVE_SUMMARY">Executive Summary</option>
          <option value="COMPLIANCE_STATUS">Compliance Status</option>
          <option value="RISK_ASSESSMENT">Risk Assessment</option>
          <option value="AUDIT_TRAIL">Audit Trail</option>
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as ReportStatus | 'all')}
          className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="all">All Status</option>
          <option value="DRAFT">Draft</option>
          <option value="FINALIZED">Finalized</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>

      {/* List */}
      {filteredReports.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-500">No reports found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReports.map((report) => (
            <div key={report.id} className="rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{report.title}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-block px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded font-medium">
                      {REPORT_TYPE_LABELS[report.type]}
                    </span>
                    <span className={`inline-block px-2 py-1 text-xs rounded font-medium ${REPORT_STATUS_COLORS[report.status]}`}>
                      {report.status}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatDate(report.generatedAt)}
                    </span>
                  </div>
                </div>
                <div className="flex gap-1">
                  <button type="button"
                    onClick={() => onReportSelect?.(report)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                    title="View"
                  >
                    <Eye className="h-4 w-4 text-gray-600" />
                  </button>
                  {report.status === 'DRAFT' && (
                    <button type="button"
                      onClick={() => handleFinalize(report.id)}
                      className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      title="Finalize"
                    >
                      <CheckCircle className="h-4 w-4 text-gray-600" />
                    </button>
                  )}
                  <button type="button"
                    onClick={() => setDeleteId(report.id)}
                    className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4 text-red-600" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-sm w-full p-6">
            <h2 className="text-lg font-bold text-gray-900">Delete Report</h2>
            <p className="text-sm text-gray-600 mt-2">
              Are you sure you want to delete this report? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 mt-4">
              <button type="button"
                onClick={() => setDeleteId(null)}
                className="px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm hover:bg-red-700 disabled:opacity-50 transition-colors flex items-center gap-2"
              >
                {isDeleting && <Loader2 className="h-4 w-4 animate-spin" />}
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
