'use client';

// A visual trend chart using simple SVG for lightweight rendering
// In a real app, use 'recharts' or 'chart.js'
export function ComplianceTrendChart() {
    // Mock data for 6 months
    const data = [65, 68, 72, 75, 82, 85];
    const months = ['Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan'];

    // Scale maths
    const max = 100;
    const height = 150;
    const width = 600;
    const xStep = width / (data.length - 1);

    // Generate path
    const pathD = data.map((val, index) => {
        const x = index * xStep;
        const y = height - (val / max) * height; // Invert Y
        return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return (
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex flex-col h-full">
            <h3 className="text-sm font-bold text-slate-800 tracking-tight mb-4">Risk Trend (90 Days)</h3>
            <div className="flex-1 relative mt-2">
                <svg className="w-full h-full" viewBox={`0 0 ${width} ${height + 20}`} preserveAspectRatio="none">
                    {/* Grid Lines */}
                    {[0, 25, 50, 75, 100].map(p => (
                        <line
                            key={p}
                            x1="0"
                            y1={height - (p / 100) * height}
                            x2={width}
                            y2={height - (p / 100) * height}
                            stroke="#e2e8f0"
                            strokeWidth="1"
                            strokeDasharray="4 4"
                        />
                    ))}

                    {/* Fill Gradient Area */}
                    <path
                        d={`${pathD} L ${width} ${height} L 0 ${height} Z`}
                        fill="url(#gradient)"
                        opacity="0.2"
                    />

                    {/* Line Path */}
                    <path
                        d={pathD}
                        fill="none"
                        stroke="#4f46e5"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />

                    {/* Dots */}
                    {data.map((val, index) => {
                        const x = index * xStep;
                        const y = height - (val / max) * height;
                        return (
                            <g key={index} className="group cursor-pointer">
                                <circle cx={x} cy={y} r="4" fill="#fff" stroke="#4f46e5" strokeWidth="2" />
                                {/* Tooltip simulation */}
                                <rect x={x - 15} y={y - 30} width="30" height="20" rx="4" fill="#1e293b" className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                <text x={x} y={y - 16} textAnchor="middle" fill="#fff" fontSize="10" className="opacity-0 group-hover:opacity-100 transition-opacity">{val}%</text>
                            </g>
                        );
                    })}

                    {/* Gradient Definition */}
                    <defs>
                        <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#4f46e5" />
                            <stop offset="100%" stopColor="#ffff" stopOpacity="0" />
                        </linearGradient>
                    </defs>
                </svg>
            </div>
            {/* X Axis Labels */}
            <div className="flex justify-between mt-2 text-xs text-slate-400 px-1">
                {months.map(m => <span key={m}>{m}</span>)}
            </div>
        </div>
    );
}
