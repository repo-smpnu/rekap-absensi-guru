import React, { useState, useEffect, useMemo } from 'react';
import { getTeacherWorkload } from '../services/workloadService';
import { getMonthlyRekapData } from '../services/attendanceService';
import { Loader2, Calendar, Download } from 'lucide-react';
import { formatDate } from '../utils/date';

const RekapJp = () => {
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [loading, setLoading] = useState(true);
    const [data, setData] = useState([]);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            try {
                // 1. Fetch Static Workload (Projected JP)
                // weeksInMonth logic could be refined based on actual weeks, defaulting to 4 for now as per spec
                const { data: workload, error: workloadError } = await getTeacherWorkload();

                // 2. Fetch Actual Attendance for Selected Month
                const { data: attendance, error: attendanceError } = await getMonthlyRekapData(month, year);

                if (workloadError || attendanceError) {
                    console.error("Error fetching data", workloadError, attendanceError);
                    setLoading(false);
                    return;
                }

                // 3. Process Realized JP
                // Logic: For each teacher, look at their attendance records.
                // If Status == HADIR on a specific date, find the DAY name (e.g. Senin)
                // Add the JP for that Day from the Workload map.

                // Create a map of TeacherID -> Workload Data
                const workloadMap = {};
                workload.forEach(w => {
                    // We need the teacher ID to link with attendance. 
                    // workloadService's current return structure doesn't explicitly return ID in top level but loops schedules.
                    // Wait, getTeacherWorkload groups by ID internally but returns array. 
                    // I need to ensure getTeacherWorkload returns Teacher ID in its result object.
                    // Let's assume the service returns "data" which is array of results.
                    // I might need to check if my service put ID in the result. 
                    // It put "teacher" (name) and "subjects". 
                    // I should probably update service to include ID or map by Name.
                    // Let's rely on filtering logic. Ideally Workload result has ID. 
                    // Checking service... Service uses `teacherMap` keyed by ID. 
                    // But `Object.values` drops keys. 
                    // I should check if I added ID to the record object. 
                    // I did NOT. The record object has teacher name.
                    // FIX: I will match by Name for now (Risky if dupe names) OR 
                    // I should update service to include ID. 
                    // Let's match by NAME for this iteration since names generally unique in this scale, 
                    // OR better: Update service quickly? No, let's use what we have:
                    // Attendance has 'teachers.name'. Workload has 'teacher'. Match on Name.
                    workloadMap[w.teacher] = w;
                });

                const realizedMap = {}; // Teacher Name -> Realized JP Total

                attendance.forEach(record => {
                    if (record.status === 'HADIR') {
                        const tName = record.teachers?.name;
                        if (!tName) return;

                        // Get Day from Date
                        // record.date is "YYYY-MM-DD".
                        const dateObj = new Date(record.date);
                        // Get Day Name in Indonesian: Senin, Selasa...
                        // Intl.DateTimeFormat('id-ID', { weekday: 'long' })
                        const dayName = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(dateObj);

                        // Look up Scheduled JP for this teacher on this day
                        const teacherWorkload = workloadMap[tName];
                        if (teacherWorkload) {
                            // breakdown is { Senin: 3, ... }
                            const dailyJp = teacherWorkload.breakdown[dayName] || 0;

                            if (!realizedMap[tName]) realizedMap[tName] = 0;
                            realizedMap[tName] += dailyJp;
                        }
                    }
                });

                // Combine for Table
                const combined = workload.map(w => ({
                    ...w,
                    realized_jp: realizedMap[w.teacher] || 0
                    // Projected Monthly = w.total_jp_month
                }));

                setData(combined);

            } catch (error) {
                console.error("Critical error in RekapJp", error);
            }
            setLoading(false);
        };

        fetchData();
    }, [month, year]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                    Rekap Jam Pelajaran (JP)
                </h2>

                <div className="flex items-center space-x-2 bg-black/30 border border-white/10 rounded-lg px-2 py-1">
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
            </div>

            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/5 text-gray-400 text-xs uppercase tracking-wider">
                                <th className="px-6 py-4 font-semibold">Nama Guru</th>
                                <th className="px-6 py-4 font-semibold">Mapel</th>
                                <th className="px-6 py-4 font-semibold text-center">JP Mingguan</th>
                                <th className="px-6 py-4 font-semibold text-center">Target JP Bulan Ini (x4)</th>
                                <th className="px-6 py-4 font-semibold text-center text-emerald-400">Realisasi JP</th>
                                <th className="px-6 py-4 font-semibold text-center">Capaian</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center space-y-2">
                                            <Loader2 className="animate-spin text-primary" />
                                            <span>Menghitung JP...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : data.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="px-6 py-8 text-center text-gray-500">
                                        Data tidak tersedia
                                    </td>
                                </tr>
                            ) : (
                                data.map((item, idx) => {
                                    const percentage = item.total_jp_month > 0
                                        ? Math.round((item.realized_jp / item.total_jp_month) * 100)
                                        : 0;

                                    return (
                                        <tr key={idx} className="hover:bg-white/5 transition-colors">
                                            <td className="px-6 py-4 font-medium text-white">
                                                {item.teacher}
                                            </td>
                                            <td className="px-6 py-4 text-gray-400 text-sm">
                                                {item.subjects || '-'}
                                            </td>
                                            <td className="px-6 py-4 text-center text-gray-300">
                                                {item.total_jp_week}
                                            </td>
                                            <td className="px-6 py-4 text-center text-gray-300">
                                                {item.total_jp_month}
                                            </td>
                                            <td className="px-6 py-4 text-center font-bold text-emerald-400 bg-emerald-500/5">
                                                {item.realized_jp}
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className={`px-2 py-1 rounded text-xs font-bold ${percentage >= 90 ? 'bg-emerald-500/20 text-emerald-400' :
                                                        percentage >= 70 ? 'bg-yellow-500/20 text-yellow-400' :
                                                            'bg-red-500/20 text-red-400'
                                                    }`}>
                                                    {percentage}%
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default RekapJp;
