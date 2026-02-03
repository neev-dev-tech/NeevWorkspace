'use client';

import React, { useState, useEffect } from 'react';
import { Download, Loader, AlertCircle, CheckCircle, FileText, BarChart3, Table2, TrendingDown } from 'lucide-react';

interface Report {
  id: string;
  type: string;
  title: string;
  period: string;
  status: string;
  createdAt: string;
}

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const reportTypes = [
    { 
      id: 'executive-summary', 
      name: 'Executive Summary', 
      format: 'PDF', 
      endpoint: '/api/reports/executive-summary/pdf', 
      icon: FileText,
      description: '1-page overview of compliance status and top risks'
    },
    { 
      id: 'audit-report', 
      name: 'Audit Report', 
      format: 'PDF', 
      endpoint: '/api/reports/audit-report/pdf', 
      icon: BarChart3,
      description: '20+ page detailed audit findings and control assessments'
    },
    { 
      id: 'control-matrix', 
      name: 'Control Matrix', 
      format: 'EXCEL', 
      endpoint: '/api/reports/control-matrix/excel', 
      icon: Table2,
      description: 'Spreadsheet with all controls, status, and evidence'
    },
    { 
      id: 'risk-register', 
      name: 'Risk Register', 
      format: 'PDF', 
      endpoint: '/api/reports/risk-register/pdf', 
      icon: TrendingDown,
      description: 'Complete risk register with scores and status'
    },
  ];

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/reports');
      if (!response.ok) throw new Error('Failed to fetch reports');
      const data = await response.json();
      setReports(Array.isArray(data) ? data : []);
    } catch (err) {
      setError('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = async (id: string, endpoint: string, filename: string) => {
    try {
      setDownloading(id);
      setError(null);

      const response = await fetch(endpoint);
      if (!response.ok) {
        // Try to read server-provided message
        let text: string | null = null;
        try {
          text = await response.text();
        } catch (e) {
          // ignore
        }
        setError(text || `Failed to download report (status ${response.status})`);
        return;
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      window.URL.revokeObjectURL(url);

      setSuccess(`${filename} downloaded successfully`);
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err?.message || 'Report service unavailable. Please try again later.');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Report Center</h1>
          <p className="text-slate-600">Download compliance, audit, and risk reports in PDF and Excel formats</p>
        </div>

        {/* Alerts */}
        {error && (
          <div role="alert" className="mb-6 flex gap-3 items-start bg-red-50 border border-red-200 rounded-lg p-4">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {success && (
          <div role="status" className="mb-6 flex gap-3 items-start bg-green-50 border border-green-200 rounded-lg p-4">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-700">{success}</p>
          </div>
        )}

        {/* Report Generator Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {reportTypes.map((report) => {
            const Icon = report.icon;
            return (
              <div
                key={report.id}
                className="bg-white rounded-lg border border-slate-200 hover:border-blue-300 shadow-sm hover:shadow-md transition-all p-6"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <Icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{report.name}</h3>
                      <p className="text-sm text-slate-500 mt-1">{report.description}</p>
                      <p className="text-xs text-slate-400 mt-2 font-medium">Format: {report.format}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    type="button"
                    onClick={() => downloadReport(report.id, report.endpoint, `${report.id}.${report.format === 'PDF' ? 'pdf' : 'xlsx'}`)}
                    disabled={downloading === report.id}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                  >
                    {downloading === report.id ? (
                      <Loader className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        Download
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Information Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Report Types</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="text-blue-600 font-bold">•</span>
                <span><strong>Executive Summary:</strong> 1-page PDF for leadership overview</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 font-bold">•</span>
                <span><strong>Audit Report:</strong> 20+ page comprehensive audit findings</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 font-bold">•</span>
                <span><strong>Control Matrix:</strong> Excel spreadsheet of all controls</span>
              </li>
              <li className="flex gap-3">
                <span className="text-blue-600 font-bold">•</span>
                <span><strong>Risk Register:</strong> PDF with complete risk inventory</span>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-lg border border-slate-200 shadow-sm p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Tips</h3>
            <ul className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="text-green-600 font-bold">✓</span>
                <span>All reports include current compliance data and risk assessments</span>
              </li>
              <li className="flex gap-3">
                <span className="text-green-600 font-bold">✓</span>
                <span>PDF reports can be printed or shared with stakeholders</span>
              </li>
              <li className="flex gap-3">
                <span className="text-green-600 font-bold">✓</span>
                <span>Excel reports can be edited for custom analysis</span>
              </li>
              <li className="flex gap-3">
                <span className="text-green-600 font-bold">✓</span>
                <span>All downloads include timestamp and organization details</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Recent Reports */}
        <div className="bg-white rounded-lg border border-slate-200 shadow-sm">
          <div className="border-b border-slate-200 p-6">
            <h2 className="text-xl font-semibold text-slate-900">Recent Reports</h2>
          </div>

          {loading ? (
            <div className="flex justify-center items-center p-12">
              <Loader className="w-6 h-6 animate-spin text-blue-600" />
            </div>
          ) : reports.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <p className="text-sm">No reports downloaded yet. Select a report type above to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-t border-slate-200 bg-slate-50">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Report
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-semibold text-slate-700 uppercase tracking-wider">
                      Created
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {reports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{report.title}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{report.type}</td>
                      <td className="px-6 py-4 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          report.status === 'FINALIZED'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {report.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
