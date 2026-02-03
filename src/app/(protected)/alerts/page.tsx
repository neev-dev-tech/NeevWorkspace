'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';

interface Alert {
  id: string;
  title: string;
  description?: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED';
  relatedEntityType?: string;
  createdAt: string;
}

interface AlertSummary {
  total: number;
  open: number;
  acknowledged: number;
  critical: number;
  high: number;
  byType: Record<string, number>;
}

export default function AlertsDashboard() {
  useAuth(); // Ensure user is authenticated
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [summary, setSummary] = useState<AlertSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'open' | 'critical'>('open');

  const fetchAlerts = React.useCallback(async () => {
    try {
      const response = await fetch(`/api/alerts?status=${filter === 'open' ? 'OPEN' : 'all'}`);
      const data = await response.json();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to fetch alerts:', error);
    } finally {
      setLoading(false);
    }
  }, [filter]);

  const fetchSummary = React.useCallback(async () => {
    try {
      const response = await fetch('/api/alerts/summary');
      const data = await response.json();
      setSummary(data);
    } catch (error) {
      console.error('Failed to fetch alert summary:', error);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();
    fetchSummary();
    
    // Refresh every 5 minutes
    const interval = setInterval(() => {
      fetchAlerts();
      fetchSummary();
    }, 5 * 60 * 1000);

    return () => clearInterval(interval);
  }, [fetchAlerts, fetchSummary]);

  const acknowledgeAlert = async (alertId: string) => {
    try {
      await fetch(`/api/alerts/${alertId}/acknowledge`, { method: 'PATCH' });
      await fetchAlerts();
      await fetchSummary();
    } catch (error) {
      console.error('Failed to acknowledge alert:', error);
    }
  };

  const resolveAlert = async (alertId: string) => {
    try {
      await fetch(`/api/alerts/${alertId}/resolve`, { method: 'PATCH' });
      await fetchAlerts();
      await fetchSummary();
    } catch (error) {
      console.error('Failed to resolve alert:', error);
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'HIGH':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-300';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <span className="px-2 py-1 bg-red-200 text-red-800 rounded text-xs font-semibold">Open</span>;
      case 'ACKNOWLEDGED':
        return <span className="px-2 py-1 bg-yellow-200 text-yellow-800 rounded text-xs font-semibold">Acknowledged</span>;
      case 'RESOLVED':
        return <span className="px-2 py-1 bg-green-200 text-green-800 rounded text-xs font-semibold">Resolved</span>;
      default:
        return null;
    }
  };

  if (loading) {
    return <div className="p-6">Loading alerts...</div>;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Alerts Dashboard</h1>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg shadow border-l-4 border-red-500">
            <div className="text-2xl font-bold text-red-600">{summary.critical}</div>
            <div className="text-gray-600 text-sm">Critical Alerts</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border-l-4 border-orange-500">
            <div className="text-2xl font-bold text-orange-600">{summary.high}</div>
            <div className="text-gray-600 text-sm">High Severity</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
            <div className="text-2xl font-bold text-blue-600">{summary.open}</div>
            <div className="text-gray-600 text-sm">Open Alerts</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
            <div className="text-2xl font-bold text-green-600">{summary.total}</div>
            <div className="text-gray-600 text-sm">Total Alerts</div>
          </div>
        </div>
      )}

      {/* Filter Buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => {
            setFilter('open');
            fetchAlerts();
          }}
          className={`px-4 py-2 rounded ${filter === 'open' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          Open ({summary?.open || 0})
        </button>
        <button
          onClick={() => {
            setFilter('critical');
            fetchAlerts();
          }}
          className={`px-4 py-2 rounded ${filter === 'critical' ? 'bg-red-600 text-white' : 'bg-gray-200'}`}
        >
          Critical ({summary?.critical || 0})
        </button>
        <button
          onClick={() => {
            setFilter('all');
            fetchAlerts();
          }}
          className={`px-4 py-2 rounded ${filter === 'all' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
        >
          All ({summary?.total || 0})
        </button>
      </div>

      {/* Alerts List */}
      <div className="space-y-2">
        {alerts.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No alerts found</div>
        ) : (
          alerts.map((alert) => (
            <div
              key={alert.id}
              className={`p-4 rounded-lg border ${getSeverityColor(alert.severity)} flex justify-between items-start`}
            >
              <div className="flex-1">
                <div className="font-semibold mb-1">{alert.title}</div>
                {alert.description && (
                  <div className="text-sm opacity-90 mb-2">{alert.description}</div>
                )}
                <div className="text-xs opacity-75">
                  {alert.relatedEntityType && `${alert.relatedEntityType} • `}
                  {new Date(alert.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getStatusBadge(alert.status)}
                {alert.status === 'OPEN' && (
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="px-3 py-1 text-xs bg-white rounded opacity-70 hover:opacity-100"
                  >
                    Ack
                  </button>
                )}
                {alert.status === 'ACKNOWLEDGED' && (
                  <button
                    onClick={() => resolveAlert(alert.id)}
                    className="px-3 py-1 text-xs bg-white rounded opacity-70 hover:opacity-100"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
