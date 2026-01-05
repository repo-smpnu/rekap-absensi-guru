import React, { useMemo, useState, useEffect } from 'react';
import { getMonthlyRekapData } from '../services/attendanceService';
import { X, Calendar } from 'lucide-react';

const TeacherRecapModal = ({ teacher, onClose }) => {
    const [attendances, setAttendances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [limit, setLimit] = useState(15);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            // We can reuse getMonthlyRekapData and filter client side or add specific query
            // Since we want stats for ONE teacher, getting all might be overkill but simple for now. 
            // Better: update service to accept teacherId, but current service gets all.
            // Let's us filters efficiently.
            const { data } = await getMonthlyRekapData(month, year);
            if (data) {
                // Filter for this teacher
                setAttendances(data.filter(a => a.teacher_id === teacher.id));
            }
            setLoading(false);
        };
        fetchData();
    }, [month, year, teacher.id]);

    const stats = useMemo(() => {
        const hadir = attendances.filter(a => a.status === 'HADIR').length;
        const izin = attendances.filter(a => a.status === 'IZIN').length;
        const alpha = attendances.filter(a => a.status === 'ALPHA').length;
        const total = hadir + izin + alpha;
        return { hadir, izin, alpha, total };
    }, [attendances]);

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
            <div className="glass-card w-full max-w-2xl p-6 relative z-10 animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">

                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-white">{teacher.name}</h3>
                        <p className="text-sm text-gray-400">{teacher.subjects || 'Guru Mapel'}</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg text-gray-400 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Filter */}
                <div className="flex items-center space-x-2 mb-6 bg-black/30 w-fit p-1 rounded-lg border border-white/5">
                    <select
                        value={limit}
                        onChange={e => setLimit(parseInt(e.target.value))}
                        className="bg-transparent text-white text-sm outline-none cursor-pointer px-2 py-1 border-r border-white/10"
                    >
                        {[15, 25, 50].map(val => (
                            <option key={val} value={val} className="bg-[#1e1e1e]">{val}</option>
                        ))}
                    </select>
                    <select
                        value={month}
                        onChange={e => setMonth(parseInt(e.target.value))}
                        className="bg-transparent text-white text-sm outline-none cursor-pointer px-2 py-1"
                    >
                        {[...Array(12)].map((_, i) => (
                            <option key={i} value={i + 1} className="bg-[#1e1e1e]">{new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(2000, i))}</option>
                        ))}
                    </select>
                    <span className="text-gray-600">/</span>
                    <select
                        value={year}
                        onChange={e => setYear(parseInt(e.target.value))}
                        className="bg-transparent text-white text-sm outline-none cursor-pointer px-2 py-1"
                    >
                        {[2024, 2025, 2026].map(y => (
                            <option key={y} value={y} className="bg-[#1e1e1e]">{y}</option>
                        ))}
                    </select>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl text-center">
                        <span className="text-2xl font-bold text-emerald-400">{stats.hadir}</span>
                        <span className="block text-[10px] uppercase tracking-wider text-emerald-500/60 mt-1">Hadir</span>
                    </div>
                    <div className="bg-yellow-500/10 border border-yellow-500/20 p-3 rounded-xl text-center">
                        <span className="text-2xl font-bold text-yellow-400">{stats.izin}</span>
                        <span className="block text-[10px] uppercase tracking-wider text-yellow-500/60 mt-1">Izin</span>
                    </div>
                    <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl text-center">
                        <span className="text-2xl font-bold text-red-400">{stats.alpha}</span>
                        <span className="block text-[10px] uppercase tracking-wider text-red-500/60 mt-1">Alpha</span>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-3 rounded-xl text-center">
                        <span className="text-2xl font-bold text-white">{stats.total}</span>
                        <span className="block text-[10px] uppercase tracking-wider text-gray-500 mt-1">Total</span>
                    </div>
                </div>

                {/* History List */}
                <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                    {loading ? (
                        <p className="text-center text-gray-500 py-4">Memuat data...</p>
                    ) : attendances.length === 0 ? (
                        <p className="text-center text-gray-600 py-8">Belum ada data absensi bulan ini.</p>
                    ) : (
                        attendances.slice(0, limit).map(item => (
                            <div key={item.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors border border-white/5">
                                <div className="flex items-center space-x-3">
                                    <div className="bg-primary/20 p-2 rounded-lg text-primary">
                                        <Calendar size={16} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white">
                                            {(() => {
                                                try {
                                                    const d = new Date(item.date);
                                                    if (isNaN(d.getTime())) return 'Tanggal tidak valid';
                                                    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'full' }).format(d);
                                                } catch (e) {
                                                    return 'Error Tanggal';
                                                }
                                            })()}
                                        </p>
                                        {item.note && <p className="text-xs text-gray-400 italic">Catatan: {item.note}</p>}
                                    </div>
                                </div>
                                <span className={`px-2 py-1 rounded text-xs font-bold ${item.status === 'HADIR' ? 'bg-emerald-500/20 text-emerald-400' :
                                    item.status === 'IZIN' ? 'bg-yellow-500/20 text-yellow-400' :
                                        'bg-red-500/20 text-red-400'
                                    }`}>
                                    {item.status}
                                </span>
                            </div>
                        ))
                    )}
                </div>

            </div>
        </div>
    );
};

export default TeacherRecapModal;
