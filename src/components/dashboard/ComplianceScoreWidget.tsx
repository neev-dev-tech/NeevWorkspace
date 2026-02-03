'use client';

import React, { useCallback, useEffect, useState } from 'react';

interface ComplianceScore {
  overallScore: number;
  byFramework: Record<string, number>;
  byControl: Record<string, number>;
  trend: {
    direction: 'up' | 'down' | 'stable';
    changePercent: number;
  };
  lastUpdated: string;
  changePercent: number;
}

interface ComplianceScoreWidgetProps {
  organizationId: string;
  refreshInterval?: number; // milliseconds
}

const FRAMEWORKS = ['ISO_27001', 'SOC2_CC6', 'PCI_DSS', 'HIPAA'];

export function ComplianceScoreWidget({
  organizationId,
  refreshInterval = 300000, // 5 minutes default
}: ComplianceScoreWidgetProps) {
  const [score, setScore] = useState<ComplianceScore | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date>(new Date());

  const fetchComplianceScore = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      // In a real app, this would call the actual API endpoint
      // For now, we'll simulate based on the complianceCalculator logic
      const response = await fetch(
        `/api/compliance/score?organizationId=${organizationId}`
      );

      if (!response.ok) {
        throw new Error('Failed to fetch compliance score');
      }

      const data = await response.json();
      setScore(data);
      setLastRefresh(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      console.error('Error fetching compliance score:', err);
    } finally {
      setLoading(false);
    }
  }, [organizationId]);

  useEffect(() => {
    fetchComplianceScore();

    const interval = setInterval(fetchComplianceScore, refreshInterval);
    return () => clearInterval(interval);
  }, [organizationId, refreshInterval, fetchComplianceScore]);

  const getTrendIcon = () => {
    if (!score) return null;

    if (score.trend.direction === 'up') {
      return <span className="text-green-600 text-xl">↑</span>;
    } else if (score.trend.direction === 'down') {
      return <span className="text-red-600 text-xl">↓</span>;
    } else {
      return <span className="text-slate-400 text-xl">→</span>;
    }
  };

  const getTrendColor = () => {
    if (!score) return 'text-slate-600';
    if (score.trend.direction === 'up') return 'text-green-600';
    if (score.trend.direction === 'down') return 'text-red-600';
    return 'text-slate-600';
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'from-green-500 to-green-600';
    if (score >= 75) return 'from-blue-500 to-blue-600';
    if (score >= 60) return 'from-yellow-500 to-yellow-600';
    if (score >= 45) return 'from-orange-500 to-orange-600';
    return 'from-red-500 to-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 90) return 'bg-green-50';
    if (score >= 75) return 'bg-blue-50';
    if (score >= 60) return 'bg-yellow-50';
    if (score >= 45) return 'bg-orange-50';
    return 'bg-red-50';
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
      {/* Header */}
      <div className="px-6 py-5 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Compliance Score</h3>
            <p className="text-sm text-slate-500 mt-1">Organization-wide compliance metrics</p>
          </div>
          <button
            onClick={fetchComplianceScore}
            disabled={loading}
            className="px-3 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 rounded-lg hover:bg-indigo-100 disabled:opacity-50 transition-colors"
          >
            {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {loading && !score ? (
          <div className="space-y-4">
            <div className="h-32 bg-slate-100 rounded-lg animate-pulse" />
            <div className="grid grid-cols-2 gap-4">
              <div className="h-20 bg-slate-100 rounded-lg animate-pulse" />
              <div className="h-20 bg-slate-100 rounded-lg animate-pulse" />
            </div>
          </div>
        ) : score ? (
          <div className="space-y-6">
            {/* Main Score Display */}
            <div className={`rounded-xl p-6 ${getScoreBgColor(score.overallScore)}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-slate-600 mb-2">Overall Compliance</p>
                  <div className="flex items-baseline gap-2">
                    <span className={`text-5xl font-bold bg-gradient-to-r ${getScoreColor(score.overallScore)} bg-clip-text text-transparent`}>
                      {score.overallScore.toFixed(1)}%
                    </span>
                    <span className="text-sm text-slate-600">/100</span>
                  </div>
                </div>

                {/* Trend Indicator */}
                <div className={`flex flex-col items-center gap-2 ${getTrendColor()}`}>
                  {getTrendIcon()}
                  <span className={`text-sm font-semibold ${getTrendColor()}`}>
                    {score.trend.direction === 'up' ? '+' : score.trend.direction === 'down' ? '-' : ''}
                    {Math.abs(score.trend.changePercent).toFixed(1)}%
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-4 w-full bg-slate-200/50 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-full bg-gradient-to-r ${getScoreColor(score.overallScore)} transition-all duration-500`}
                  style={{ width: `${Math.min(100, score.overallScore)}%` }}
                />
              </div>
            </div>

            {/* Framework Breakdown */}
            <div>
              <h4 className="text-sm font-semibold text-slate-900 mb-4">Framework Compliance</h4>
              <div className="grid grid-cols-2 gap-4">
                {FRAMEWORKS.map((framework) => {
                  const frameworkScore = score.byFramework[framework] || 0;
                  return (
                    <div
                      key={framework}
                      className="p-4 bg-slate-50 rounded-lg border border-slate-200"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-xs font-medium text-slate-600">
                            {framework.replace(/_/g, ' ')}
                          </p>
                          <p className={`text-lg font-bold mt-1 ${
                            frameworkScore >= 75 ? 'text-green-600' :
                            frameworkScore >= 60 ? 'text-blue-600' :
                            'text-orange-600'
                          }`}>
                            {frameworkScore.toFixed(0)}%
                          </p>
                        </div>
                      </div>
                      <div className="w-full bg-slate-300 rounded-full h-1.5">
                        <div
                          className={`h-full rounded-full transition-all ${
                            frameworkScore >= 75 ? 'bg-green-500' :
                            frameworkScore >= 60 ? 'bg-blue-500' :
                            'bg-orange-500'
                          }`}
                          style={{ width: `${frameworkScore}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Last Updated */}
            <div className="pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500">
                Last updated: {lastRefresh.toLocaleTimeString()}
              </p>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
