'use client';

type ActivityItem = {
    id: string;
    user: string;
    action: string;
    target: string;
    time: string;
};

export function ActivityFeed({ activities }: { activities: ActivityItem[] }) {
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-100 h-full">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Recent Activity</h3>
            <div className="space-y-6">
                {activities.map((item, i) => (
                    <div key={item.id} className="flex gap-4 relative">
                        {/* Connecting Line */}
                        {i !== activities.length - 1 && (
                            <div className="absolute left-[19px] top-8 bottom-[-24px] w-0.5 bg-slate-100"></div>
                        )}

                        <div className="w-10 h-10 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0 z-10 text-slate-500 font-bold text-xs">
                            {item.user.charAt(0)}
                        </div>

                        <div>
                            <p className="text-sm text-slate-800">
                                <span className="font-semibold">{item.user}</span> {item.action} <span className="font-semibold text-indigo-600">{item.target}</span>
                            </p>
                            <p className="text-xs text-slate-400 mt-1">{item.time}</p>
                        </div>
                    </div>
                ))}

                {activities.length === 0 && (
                    <p className="text-sm text-slate-400 text-center py-8">No recent activity.</p>
                )}
            </div>
        </div>
    );
}
