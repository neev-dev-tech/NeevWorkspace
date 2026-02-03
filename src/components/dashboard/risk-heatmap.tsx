'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';

type RiskDistribution = {
    count: number;
    riskIds: string[];
};

type RiskStats = {
    total: number;
    byLevel: {
        LOW: number;
        MEDIUM: number;
        HIGH: number;
        CRITICAL: number;
    };
    distribution: Record<string, RiskDistribution>;
};

export function RiskHeatmap() {
    const { user } = useAuth();
    const [stats, setStats] = useState<RiskStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedCell, setSelectedCell] = useState<{ x: number; y: number } | null>(null);

    useEffect(() => {
        async function fetchStats() {
            if (!user?.organizationId) return;

            try {
                const res = await fetch(`/api/v1/risks/stats?organizationId=${user.organizationId}`);
                if (res.ok) {
                    const data = await res.json();
                    setStats(data);
                }
            } catch (error) {
                console.error('Failed to fetch risk stats', error);
            } finally {
                setLoading(false);
            }
        }

        fetchStats();
    }, [user?.organizationId]);

    const getCellColor = (impact: number, likelihood: number) => {
        // Logic to determine color based on risk score (Impact * Likelihood)
        const score = impact * likelihood;

        if (score >= 15) return 'bg-red-500 hover:bg-red-600'; // Critical/High
        if (score >= 8) return 'bg-yellow-400 hover:bg-yellow-500'; // Medium
        return 'bg-green-400 hover:bg-green-500'; // Low
    };

    const getCellClass = (impact: number, likelihood: number) => {
        const key = `${likelihood}-${impact}`;
        const count = stats?.distribution[key]?.count || 0;
        const colorClass = getCellColor(impact, likelihood);

        return cn(
            'w-full h-full min-h-[60px] flex items-center justify-center text-white font-bold rounded-md transition-all cursor-pointer border-2 border-transparent',
            colorClass,
            count === 0 && 'opacity-30 hover:opacity-50',
            selectedCell?.x === impact && selectedCell?.y === likelihood && 'border-black shadow-lg scale-105 z-10'
        );
    };

    if (loading) {
        return (
            <Card className="col-span-1 min-h-[400px] flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </Card>
        );
    }

    return (
        <Card className="col-span-1 h-full">
            <CardHeader>
                <CardTitle>Risk Heatmap</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col h-full gap-4">
                    <div className="grid grid-cols-[auto_1fr] gap-4 h-full">
                        {/* Y-Axis Label */}
                        <div className="flex items-center justify-center -rotate-90 w-8 font-semibold text-sm text-muted-foreground whitespace-nowrap">
                            Likelihood (1-5)
                        </div>

                        <div className="flex flex-col gap-2">
                            {/* Grid */}
                            <div className="grid grid-rows-5 gap-2 flex-1">
                                {[5, 4, 3, 2, 1].map((likelihood) => (
                                    <div key={likelihood} className="grid grid-cols-5 gap-2">
                                        {[1, 2, 3, 4, 5].map((impact) => {
                                            const key = `${likelihood}-${impact}`;
                                            const count = stats?.distribution[key]?.count || 0;

                                            return (
                                                <div
                                                    key={key}
                                                    className={getCellClass(impact, likelihood)}
                                                    onClick={() => setSelectedCell({ x: impact, y: likelihood })}
                                                    title={`Impact: ${impact}, Likelihood: ${likelihood}, Risks: ${count}`}
                                                >
                                                    {count > 0 && count}
                                                </div>
                                            );
                                        })}
                                    </div>
                                ))}
                            </div>

                            {/* X-Axis Label */}
                            <div className="text-center font-semibold text-sm text-muted-foreground mt-2">
                                Impact (1-5)
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}

// Ensure this component is default exported for easy import
export default RiskHeatmap;
