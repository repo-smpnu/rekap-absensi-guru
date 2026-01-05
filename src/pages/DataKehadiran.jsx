import React, { useState, useEffect } from 'react';
import { getAttendances } from '../services/attendanceService';
import { formatDate } from '../utils/date';
import Badge from '../components/Badge';
import { Search, ChevronLeft, ChevronRight, Loader2, Filter } from 'lucide-react';

const DataKehadiran = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [month, setMonth] = useState(new Date().getMonth() + 1);
    const [year, setYear] = useState(new Date().getFullYear());
    const [search, setSearch] = useState('');

    const [limit, setLimit] = useState(15);

    // Debounce search could be added here, but for simplicity relying on direct effect or separate trigger
    // Since 'getAttendances' handles params.

    const fetchData = async () => {
        setLoading(true);
        const { data: result, count, error } = await getAttendances({
            month,
            year,
            page,
            limit,
            search // attendanceService implementation needs to handle this (e.g. client side or query)
            // I noted in attendanceService that text search might be tricky without exact implementation.
            // Assume simple search
        });

        if (result) {
            setData(result);
            setHasMore(result.length === limit);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData();
    }, [page, month, year, limit]); // Re-fetch when limit changes

    // Handle Search on Enter or Button
    const handleSearch = (e) => {
        e.preventDefault();
        setPage(0);
        fetchData();
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
                    Data Kehadiran
                </h2>

                {/* Filters */}
                <div className="flex flex-wrap items-center gap-2">
                    <form onSubmit={handleSearch} className="relative group">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari guru..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="bg-black/30 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-sm text-white outline-none focus:ring-1 focus:ring-primary w-[200px]"
                        />
                    </form>

                    <div className="flex items-center space-x-2 bg-black/30 border border-white/10 rounded-lg px-2 py-1">
                        <select
                            value={limit}
                            onChange={(e) => {
                                setLimit(parseInt(e.target.value));
                                setPage(0); // Reset page on limit change
                            }}
                            className="bg-transparent text-white text-sm outline-none cursor-pointer hover:text-primary transition-colors border-r border-white/10 pr-2 mr-2"
                        >
                            {[15, 25, 50].map(val => (
                                <option key={val} value={val} className="bg-[#1e1e1e]">{val} Baris</option>
                            ))}
                        </select>
                        <CalendarSelect month={month} setMonth={setMonth} year={year} setYear={setYear} />
                    </div>
                </div>
            </div>

            {/* Table */}
            <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b border-white/5 bg-white/5 text-gray-400 text-xs uppercase tracking-wider">
                                <th className="px-6 py-4 font-semibold">Tanggal</th>
                                <th className="px-6 py-4 font-semibold">Hari</th>
                                <th className="px-6 py-4 font-semibold">Nama Guru</th>
                                <th className="px-6 py-4 font-semibold">Status</th>
                                <th className="px-6 py-4 font-semibold">Keterangan</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                        <div className="flex flex-col items-center justify-center space-y-2">
                                            <Loader2 className="animate-spin text-primary" />
                                            <span>Memuat data...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : data.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                                        Tidak ada data ditemukan
                                    </td>
                                </tr>
                            ) : (
                                data.map((item) => (
                                    <tr key={item.id} className="hover:bg-white/5 transition-colors group">
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-300 group-hover:text-white transition-colors">
                                            {formatDate(item.date)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                                            {item.day}
                                        </td>
                                        <td className="px-6 py-4 font-medium text-white">
                                            {item.teachers?.name || 'Unknown'}
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge status={item.status} />
                                        </td>
                                        <td className="px-6 py-4 text-gray-400 text-sm max-w-xs truncate">
                                            {item.note || '-'}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="flex items-center justify-between px-6 py-4 border-t border-white/5 bg-black/20">
                    <button
                        onClick={() => setPage(p => Math.max(0, p - 1))}
                        disabled={page === 0 || loading}
                        className="flex items-center space-x-1 text-sm text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                        <ChevronLeft size={16} />
                        <span>Sebelumnya</span>
                    </button>

                    <span className="text-xs text-gray-600 font-mono">
                        Halaman {page + 1}
                    </span>

                    <button
                        onClick={() => setPage(p => p + 1)}
                        disabled={!hasMore || loading}
                        className="flex items-center space-x-1 text-sm text-gray-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                    >
                        <span>Selanjutnya</span>
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

const CalendarSelect = ({ month, setMonth, year, setYear }) => (
    <>
        <select
            value={month}
            onChange={e => setMonth(parseInt(e.target.value))}
            className="bg-transparent text-white text-sm outline-none cursor-pointer hover:text-primary transition-colors"
        >
            {[...Array(12)].map((_, i) => (
                <option key={i} value={i + 1} className="bg-[#1e1e1e]">{new Intl.DateTimeFormat('id-ID', { month: 'short' }).format(new Date(2000, i))}</option>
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
    </>
);

export default DataKehadiran;
