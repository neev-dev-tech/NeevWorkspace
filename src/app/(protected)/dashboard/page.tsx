"use client";
import { useAuth } from '@/lib/auth-context';
import { getDashboardStats, getPendingTasks, getRecentActivity, getRiskOverview } from '@/actions/dashboard';
import { useState, useEffect } from 'react';
import { ComplianceWidget } from '@/components/dashboard/ComplianceWidget';
import { TasksWidget } from '@/components/dashboard/TasksWidget';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { ExecutiveSummary } from '@/components/dashboard/ExecutiveSummary';
import { InviteTeamModal } from '@/components/dashboard/InviteTeamModal';
import AuditExportButton from '@/components/dashboard/AuditExportButton';
import { ComplianceTrendChart } from '@/components/dashboard/ComplianceTrendChart';
import { FrameworkProgressWidget } from '@/components/dashboard/FrameworkProgressWidget';
import { AutomationCoverageWidget } from '@/components/dashboard/AutomationCoverageWidget';
import { AuditReadinessWidget } from '@/components/dashboard/AuditReadinessWidget';
import { RiskHeatmap } from '@/components/dashboard/risk-heatmap';
import { AlertCircle } from 'lucide-react';

interface DashboardStats {
    totalControls: number;
    totalRisks: number;
    pendingReviews: number;
    complianceScore: number;
    policiesScore: number;
    evidenceScore: number;
    testsScore: number;
}

interface PendingTasks {
    policies: { id: string; name: string; status: string; version: string }[];
    evidence: { id: string; title: string; status: string; dueDate: Date | null }[];
    tests: { id: string; name: string; framework: string | null; status: string }[];
}

interface RecentActivity {
    id: string;
    user: string;
    action: string;
    target: string;
    time: string;
}

interface RiskOverview {
    critical: number;
    high: number;
    medium: number;
    low: number;
}

export default function DashboardPage() {
    const { user, isLoading: authLoading } = useAuth();
    console.log('Dashboard: Render. User:', user?.email, 'AuthLoading:', authLoading);

    // State for all data
    const [stats, setStats] = useState<DashboardStats>({
        totalControls: 0,
        totalRisks: 0,
        pendingReviews: 0,
        complianceScore: 0,
        policiesScore: 0,
        evidenceScore: 0,
        testsScore: 0
    });
    const [pendingTasks, setPendingTasks] = useState<PendingTasks>({ policies: [], evidence: [], tests: [] });
    const [activity, setActivity] = useState<RecentActivity[]>([]);
    const [riskOverview, setRiskOverview] = useState<RiskOverview>({ critical: 0, high: 0, medium: 0, low: 0 });
    const [showInvite, setShowInvite] = useState(false);

    const [loading, setLoading] = useState(true);
    const [fetchError, setFetchError] = useState<string | null>(null);

    useEffect(() => {
        async function fetchAllData() {
            setLoading(true); // Ensure loading is true on start
            console.log('Dashboard: Fetching data for user:', user?.email);
            if (user?.organizationId) {
                try {
                    console.log('Dashboard: Calling Server Actions...');
                    // Parallel fetching
                    const [statsData, tasksData, activityData, riskData] = await Promise.all([
                        getDashboardStats(user.organizationId),
                        getPendingTasks(user.organizationId),
                        getRecentActivity(user.organizationId),
                        getRiskOverview(user.organizationId)
                    ]);
                    console.log('Dashboard: Data received', { statsData });

                    setStats(statsData);
                    setPendingTasks(tasksData);
                    setActivity(activityData);
                    setRiskOverview(riskData);
                } catch (e: any) {
                    console.error('Dashboard: Fetch Error', e);
                    setFetchError(e?.message || 'Failed to load dashboard data.');
                }
            } else {
                console.log('Dashboard: No Org ID');
            }
            setLoading(false);
        }

        if (authLoading) return;

        if (user) {
            fetchAllData();
        } else {
            const timer = setTimeout(() => setLoading(false), 0);
            return () => clearTimeout(timer);
        }
    }, [user, authLoading]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center min-h-[500px] gap-4">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            <p className="text-slate-500 text-sm">Loading Dashboard...</p>
        </div>
    );

    // Show fetch error if present
    if (fetchError) return (
        <div className="flex flex-col items-center justify-center min-h-[300px] gap-4">
            <div role="alert" className="mb-6 flex gap-3 items-start bg-red-50 border border-red-200 rounded-lg p-4 max-w-xl">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700">{fetchError}</p>
            </div>
        </div>
    );

    const complianceStats = {
        percentage: stats.complianceScore,
        nonCompliantCount: stats.totalRisks,
        policiesStatus: stats.policiesScore,
        evidenceStatus: stats.evidenceScore,
        testsStatus: stats.testsScore
    };


    return (
        <div className="space-y-6 max-w-[1600px] mx-auto pb-10">
            {/* Header Area */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard</h1>
                    <p className="text-slate-500">Welcome back, {user?.fullName}</p>
                </div>
                <div className="flex gap-2">
                    <AuditExportButton />
                    <button
                        onClick={() => setShowInvite(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 shadow-sm transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
                        Invite Team
                    </button>
                </div>
            </div>

            {/* 1. Executive Summary Bar (Premium Signal) */}
            <ExecutiveSummary
                auditReadiness={stats.complianceScore}
                highRiskCount={riskOverview.critical + riskOverview.high}
                expiringExceptions={2} // Mock for now
                evidenceCoverage={84}  // Mock for now
            />

            {/* Main Grid: Updated to 4 cols to fit Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

                {/* Col 1: Compliance Widget */}
                <div className="lg:col-span-1">
                    <ComplianceWidget stats={complianceStats} />
                </div>

                {/* Col 2: Trend Chart & Risk Heatmap (Wide) */}
                <div className="lg:col-span-2 space-y-6">
                    <div>
                        <ComplianceTrendChart />
                    </div>
                    <div>
                        <RiskHeatmap />
                    </div>
                </div>

                <div className="lg:col-span-1 space-y-6">
                    <div>
                        <AuditReadinessWidget />
                    </div>
                    <div>
                        <FrameworkProgressWidget />
                    </div>
                    <div>
                        <AutomationCoverageWidget />
                    </div>
                </div>
            </div>

            {/* Bottom Row: Tasks & Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[450px]">
                <div className="lg:col-span-2 h-full">
                    <TasksWidget data={pendingTasks} />
                </div>
                <div className="lg:col-span-1 h-full">
                    <ActivityFeed activities={activity} />
                </div>
            </div>

            {/* Modals */}
            <InviteTeamModal isOpen={showInvite} onClose={() => setShowInvite(false)} />
        </div>
    );
}
