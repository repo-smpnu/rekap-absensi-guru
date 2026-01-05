import React, { useEffect, useState, useMemo } from 'react';
import { getMonthlyRekapData } from '../services/attendanceService';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { Users, CheckCircle, AlertTriangle, XCircle, Calendar, ArrowUp, ArrowDown } from 'lucide-react';

const Dashboard = () => {
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());

    useEffect(() => {
        const loadStats = async () => {
            setLoading(true);
            const { data: result, error } = await getMonthlyRekapData(month, year);
            if (!error && result) {
                setData(result);
            }
            setLoading(false);
        };
        loadStats();
    }, [month, year]);

    const stats = useMemo(() => {
        const total = data.length;
        const hadir = data.filter(d => d.status === 'HADIR').length;
        const izin = data.filter(d => d.status === 'IZIN').length;
        const alpha = data.filter(d => d.status === 'ALPHA').length;

        // Percentage
        const hadirPct = total ? Math.round((hadir / total) * 100) : 0;

        return { total, hadir, izin, alpha, hadirPct };
    }, [data]);

    // Calculate Top Absentees (Izin + Alpha)
    const topAbsentees = useMemo(() => {
        const teacherStats = {};

        data.forEach(record => {
            const id = record.teacher_id;
            const name = record.teachers?.name || 'Unknown';
            const status = record.status;

            if (!teacherStats[id]) {
                teacherStats[id] = { name, izin: 0, alpha: 0, total: 0 };
            }

            if (status === 'IZIN') {
                teacherStats[id].izin++;
                teacherStats[id].total++;
            } else if (status === 'ALPHA') {
                teacherStats[id].alpha++;
                teacherStats[id].total++;
            }
        });

        // Convert to array and sort by total descending
        return Object.values(teacherStats)
            .filter(t => t.total > 0)
            .sort((a, b) => b.total - a.total)
            .slice(0, 5); // Top 5
    }, [data]);

    const chartData = useMemo(() => [
        { name: 'Hadir', value: stats.hadir, color: '#10b981' }, // Primary Green
        { name: 'Izin', value: stats.izin, color: '#eab308' },  // Yellow
        { name: 'Alpha', value: stats.alpha, color: '#ef4444' }, // Red
    ], [stats]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
                        Dashboard
                    </h2>
                    <p className="text-gray-500 text-sm mt-1">
                        Statistik kehadiran bulan {new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(year, month - 1))} {year}
                    </p>
                </div>
                <div className="flex space-x-2">
                    <select
                        value={month}
                        onChange={e => setMonth(parseInt(e.target.value))}
                        className="bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-primary"
                    >
                        {[...Array(12)].map((_, i) => (
                            <option key={i} value={i + 1}>{new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(2000, i))}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Total Kehadiran"
                    value={stats.total}
                    icon={Users}
                    color="text-blue-400"
                    bg="bg-blue-400/10"
                />
                <StatCard
                    title="Hadir"
                    value={stats.hadir}
                    subValue={`${stats.hadirPct}%`}
                    icon={CheckCircle}
                    color="text-emerald-400"
                    bg="bg-emerald-400/10"
                />
                <StatCard
                    title="Izin / Sakit"
                    value={stats.izin}
                    icon={AlertTriangle}
                    color="text-yellow-400"
                    bg="bg-yellow-400/10"
                />
                <StatCard
                    title="Alpha"
                    value={stats.alpha}
                    icon={XCircle}
                    color="text-red-400"
                    bg="bg-red-400/10"
                />
            </div>

            {/* Charts & Lists Section */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

                {/* Chart */}
                <div className="glass-card p-6 min-h-[400px]">
                    <h3 className="text-lg font-semibold mb-6 flex items-center space-x-2">
                        <Calendar size={18} className="text-primary" />
                        <span>Sebaran Kehadiran</span>
                    </h3>
                    <div style={{ width: '100%', height: 320 }}>
                        {loading ? (
                            <div className="h-full w-full flex items-center justify-center text-gray-500">Memuat data...</div>
                        ) : stats.total === 0 ? (
                            <div className="h-full w-full flex items-center justify-center text-gray-500">Belum ada data</div>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={chartData.filter(x => x.value > 0)}
                                        cx="50%"
                                        cy="50%"
                                        innerRadius={80}
                                        outerRadius={120}
                                        paddingAngle={5}
                                        dataKey="value"
                                        stroke="none"
                                    >
                                        {chartData.map((entry, index) => (
                                            <Cell key={`cell-${index}`} fill={entry.color} />
                                        ))}
                                    </Pie>
                                    <Tooltip
                                        contentStyle={{ backgroundColor: '#1e1e1e', borderColor: '#333', borderRadius: '8px' }}
                                        itemStyle={{ color: '#fff' }}
                                    />
                                    <Legend verticalAlign="bottom" height={36} />
                                </PieChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Top Absentees List */}
                <div className="glass-card p-6 min-h-[400px] flex flex-col">
                    <h3 className="text-lg font-semibold mb-4 flex items-center space-x-2 text-red-400">
                        <AlertTriangle size={18} />
                        <span>Guru Sering Izin / Alpha</span>
                    </h3>

                    <div className="flex-1 overflow-y-auto custom-scrollbar">
                        {topAbsentees.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-center text-gray-500">
                                <CheckCircle size={48} className="mb-2 opacity-20 text-emerald-500" />
                                <p>Alhamdulillah, nihil data izin/alpha bulan ini.</p>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {topAbsentees.map((t, idx) => (
                                    <div key={idx} className="bg-white/5 border border-white/5 rounded-lg p-3 flex items-center justify-between hover:bg-white/10 transition-colors">
                                        <div className="flex items-center space-x-3">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${idx === 0 ? 'bg-yellow-500 text-black' : 'bg-gray-700 text-gray-400'}`}>
                                                {idx + 1}
                                            </div>
                                            <div>
                                                <h4 className="font-medium text-white">{t.name}</h4>
                                                <p className="text-xs text-gray-500">Total ketidakhadiran: {t.total} kali</p>
                                            </div>
                                        </div>
                                        <div className="flex space-x-2 text-xs font-bold">
                                            {t.izin > 0 && (
                                                <span className="bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">
                                                    {t.izin} Izin
                                                </span>
                                            )}
                                            {t.alpha > 0 && (
                                                <span className="bg-red-500/20 text-red-400 px-2 py-1 rounded">
                                                    {t.alpha} Alpha
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <p className="text-center text-xs text-gray-500 mt-4 pt-4 border-t border-white/5">
                        Data berdasarkan rekapitulasi bulan ini.
                    </p>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ title, value, subValue, icon: Icon, color, bg }) => (
    <div className="glass-card p-5 group hover:bg-white/5 transition-colors duration-300">
        <div className="flex items-start justify-between mb-4">
            <div>
                <p className="text-gray-400 text-xs font-medium uppercase tracking-wider">{title}</p>
                <div className="flex items-baseline space-x-2 mt-1">
                    <h3 className="text-2xl font-bold text-white">{value}</h3>
                    {subValue && (
                        <span className={`text-xs font-medium px-1.5 py-0.5 rounded-full ${bg} ${color}`}>
                            {subValue}
                        </span>
                    )}
                </div>
            </div>
            <div className={`p-2.5 rounded-xl ${bg} ${color} group-hover:scale-110 transition-transform duration-300`}>
                <Icon size={20} />
            </div>
        </div>
        <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden">
            {/* Pseudo progress bar for aesthetics */}
            <div className={`h-full ${color.replace('text-', 'bg-')} w-[70%] opacity-50`}></div>
        </div>
    </div>
);

export default Dashboard;
