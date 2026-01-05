import React, { useState, useEffect, useMemo, useRef } from 'react';
import { getMonthlyRekapData } from '../services/attendanceService';
import { useTeacherMap } from '../hooks/useTeacherMap';
import { Printer, Download, Calendar, FileDown } from 'lucide-react';

const RekapBulanan = () => {
    const { teachers, teacherMap } = useTeacherMap();
    const [attendances, setAttendances] = useState([]);
    const [loading, setLoading] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const printRef = useRef();

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const { data } = await getMonthlyRekapData(month, year);
            if (data) setAttendances(data);
            setLoading(false);
        };
        fetchData();
    }, [month, year]);

    const stats = useMemo(() => {
        return teachers.map(t => {
            const records = attendances.filter(a => a.teacher_id === t.id);
            const hadir = records.filter(a => a.status === 'HADIR').length;
            const izin = records.filter(a => a.status === 'IZIN').length;
            const alpha = records.filter(a => a.status === 'ALPHA').length;
            const total = hadir + izin + alpha;
            const pct = total > 0 ? Math.round((hadir / total) * 100) : 0;
            return {
                ...t,
                hadir,
                izin,
                alpha,
                total,
                pct
            };
        });
    }, [attendances, teachers]);

    const handlePrint = () => {
        window.print();
    };

    const handleExport = () => {
        const csvContent = [
            ['Nama Guru', 'Hadir', 'Izin', 'Alpha', 'Total', 'Persentase (%)'],
            ...stats.map(s => [
                `"${s.name}"`, // Wrap in quotes to handle commas
                s.hadir,
                s.izin,
                s.alpha,
                s.total,
                `${s.pct}%`
            ])
        ]
            .map(e => e.join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `Rekap_Absensi_${month}_${year}.csv`;
        link.click();
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <style>
                {`
          @media print {
            @page {
              size: 330mm 215mm;
              margin: 10mm;
            }
            
            * {
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
              text-shadow: none !important;
            }

            /* Visibility Strategy: safer than display:none for React roots */
            body {
              visibility: hidden;
              background-color: white !important;
            }
            
            #print-area {
              visibility: visible !important;
              position: fixed;
              left: 0;
              top: 0;
              width: 100vw;
              height: 100vh;
              z-index: 9999;
              background: white !important;
              color: black !important;
              padding: 0;
              margin: 0;
              overflow: visible !important;
            }

            #print-area * {
              visibility: visible !important;
            }

            /* Typography Overrides */
            h1, h2, h3, h4, p, span, div, td, th {
                color: black !important;
            }

            /* Table Styling */
            table { width: 100%; border-collapse: collapse; font-size: 11pt; }
            th, td { 
                border: 1px solid #000 !important; 
                padding: 6px 8px; 
            }
            
            /* Backgrounds */
            th { background-color: #f3f4f6 !important; font-weight: bold; }
            .col-hadir { background-color: #d1fae5 !important; } 
            .col-izin  { background-color: #fef08a !important; } 
            .col-alpha { background-color: #fecaca !important; } 

            /* Badges */
            .badge-good { background-color: #10b981 !important; color: white !important; border-radius: 4px; padding: 2px 4px; display: inline-block; }
            .badge-warn { background-color: #f59e0b !important; color: black !important; border-radius: 4px; padding: 2px 4px; display: inline-block; }
            .badge-bad  { background-color: #ef4444 !important; color: white !important; border-radius: 4px; padding: 2px 4px; display: inline-block; }

            .no-print { display: none !important; }

            .glass-card { 
                background: none !important; 
                border: none !important; 
                box-shadow: none !important; 
                backdrop-filter: none !important;
            }
          }
        `}
            </style>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 no-print">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
                    Rekap Bulanan
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center space-x-2 bg-black/30 border border-white/10 rounded-lg px-2 py-1">
                        <select
                            value={month}
                            onChange={e => setMonth(parseInt(e.target.value))}
                            className="bg-transparent text-white text-sm outline-none cursor-pointer hover:text-primary transition-colors"
                        >
                            {[...Array(12)].map((_, i) => (
                                <option key={i} value={i + 1} className="bg-[#1e1e1e]">{new Intl.DateTimeFormat('id-ID', { month: 'long' }).format(new Date(2000, i))}</option>
                            ))}
                        </select>
                        <span className="text-gray-600">/</span>
                        <select
                            value={year}
                            onChange={e => setYear(parseInt(e.target.value))}
                            className="bg-transparent text-white text-sm outline-none cursor-pointer hover:text-primary transition-colors"
                        >
                            {[2024, 2025, 2026].map(y => (
                                <option key={y} value={y} className="bg-[#1e1e1e]">{y}</option>
                            ))}
                        </select>
                    </div>

                    <button onClick={handleExport} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 text-gray-300 transition-colors" title="Export CSV">
                        <Download size={20} />
                    </button>

                    <button onClick={handlePrint} className="p-2 bg-primary hover:bg-emerald-400 text-black rounded-lg transition-colors font-bold flex items-center space-x-2">
                        <Printer size={20} />
                        <span className="hidden md:inline">Cetak</span>
                    </button>
                </div>
            </div>

            <div id="print-area" className="glass-card overflow-hidden bg-[#1e1e1e]/60 print:bg-white print:text-black">
                <div className="p-6 border-b border-white/5 print:border-none flex justify-between items-center print:mb-4 print:p-0">
                    <div>
                        <h3 className="text-xl font-bold text-white print:text-black">Laporan Kehadiran Guru</h3>
                        <p className="text-sm text-gray-400 print:text-gray-600">SMP NU Assalafie</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm font-medium text-white print:text-black">
                            Periode: {new Intl.DateTimeFormat('id-ID', { month: 'long', year: 'numeric' }).format(new Date(year, month - 1))}
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left bg-transparent">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/5 print:bg-gray-100 text-gray-400 text-xs uppercase tracking-wider">
                                <th className="px-6 py-4 font-semibold print:px-2 print:py-1">No</th>
                                <th className="px-6 py-4 font-semibold print:px-2 print:py-1">Nama Guru</th>
                                <th className="px-6 py-4 font-semibold text-center text-emerald-400 print:text-black print:px-2 print:py-1">Hadir</th>
                                <th className="px-6 py-4 font-semibold text-center text-yellow-400 print:text-black print:px-2 print:py-1">Izin</th>
                                <th className="px-6 py-4 font-semibold text-center text-red-400 print:text-black print:px-2 print:py-1">Alpha</th>
                                <th className="px-6 py-4 font-semibold text-center print:px-2 print:py-1">Total</th>
                                <th className="px-6 py-4 font-semibold text-center print:px-2 print:py-1">% Kehadiran</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 print:divide-black">
                            {stats.map((item, index) => (
                                <tr key={item.id} className="hover:bg-white/5 transition-colors group print:hover:bg-transparent">
                                    <td className="px-6 py-4 whitespace-nowrap text-gray-400 print:text-black w-12 print:px-2 print:py-1">{index + 1}</td>
                                    <td className="px-6 py-4 font-medium text-white print:text-black print:px-2 print:py-1">{item.name}</td>
                                    <td className="px-6 py-4 text-center text-emerald-400 font-bold bg-emerald-500/5 print:col-hadir print:px-2 print:py-1">{item.hadir}</td>
                                    <td className="px-6 py-4 text-center text-yellow-400 font-bold bg-yellow-500/5 print:col-izin print:px-2 print:py-1">{item.izin}</td>
                                    <td className="px-6 py-4 text-center text-red-400 font-bold bg-red-500/5 print:col-alpha print:px-2 print:py-1">{item.alpha}</td>
                                    <td className="px-6 py-4 text-center text-white print:text-black font-bold print:px-2 print:py-1">{item.total}</td>
                                    <td className="px-6 py-4 text-center print:px-2 print:py-1">
                                        <span className={`px-2 py-1 rounded text-xs font-bold ${item.pct >= 90 ? 'bg-emerald-500/20 text-emerald-400 print:badge-good' :
                                            item.pct >= 70 ? 'bg-yellow-500/20 text-yellow-400 print:badge-warn' :
                                                'bg-red-500/20 text-red-400 print:badge-bad'
                                            }`}>
                                            {item.pct}%
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default RekapBulanan;
