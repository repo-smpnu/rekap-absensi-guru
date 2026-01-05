import React, { useState, useMemo, useEffect } from 'react';
import { useTeacherMap } from '../hooks/useTeacherMap';
import { parseAttendanceText } from '../utils/parser';
import { submitAttendance, getDailyAttendance } from '../services/attendanceService';
import { formatDate } from '../utils/date';
import Badge from '../components/Badge';
import { Save, AlertCircle, CheckCircle, Loader2, ArrowRight, RefreshCw, AlertTriangle } from 'lucide-react';

const UploadRekap = () => {
    const { teacherMap, teacherKeywordsMap, loading: loadingTeachers } = useTeacherMap();
    const [text, setText] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [parsedData, setParsedData] = useState({ result: [], notFound: [] });
    const [status, setStatus] = useState('idle'); // idle, saving, success, error
    const [errorMessage, setErrorMessage] = useState('');

    // Track existing attendance for the selected date to warn duplicates
    const [existingIds, setExistingIds] = useState(new Set());
    const [loadingExisting, setLoadingExisting] = useState(false);

    // Fetch existing attendance when date changes
    useEffect(() => {
        const fetchExisting = async () => {
            setLoadingExisting(true);
            const { data, error } = await getDailyAttendance(date);
            if (data) {
                const ids = new Set(data.map(item => item.teacher_id));
                setExistingIds(ids);
            }
            setLoadingExisting(false);
        };
        fetchExisting();
    }, [date]);

    // Auto-parse when text changes
    useEffect(() => {
        if (!text || loadingTeachers) {
            setParsedData({ result: [], notFound: [] });
            return;
        }
        const { result, notFound } = parseAttendanceText(text, teacherKeywordsMap, teacherMap);
        setParsedData({ result, notFound });
    }, [text, teacherKeywordsMap, teacherMap, loadingTeachers]);

    const handleSave = async () => {
        if (parsedData.result.length === 0) return;

        setStatus('saving');
        try {
            // detailed payload for DB
            const payload = parsedData.result.map(item => ({
                date: date,
                day: new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(new Date(date)),
                teacher_id: item.teacher_id,
                status: item.status,
                note: item.note
            }));

            const { error } = await submitAttendance(payload);
            if (error) throw error;

            setStatus('success');
            setText(''); // clear input
            setTimeout(() => setStatus('idle'), 3000);

            // Refresh existing list
            const { data } = await getDailyAttendance(date);
            if (data) {
                const ids = new Set(data.map(item => item.teacher_id));
                setExistingIds(ids);
            }
        } catch (err) {
            console.error(err);
            setStatus('error');
            setErrorMessage(err.message || 'Gagal menyimpan data');
        }
    };

    if (loadingTeachers) {
        return (
            <div className="flex items-center justify-center p-12">
                <Loader2 className="animate-spin text-primary" size={32} />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
                    Upload Rekap Absensi
                </h2>

                {/* Date Picker */}
                <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-primary/50 outline-none"
                />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Input Section */}
                <div className="space-y-4">
                    <div className="glass-card p-1">
                        <textarea
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            placeholder={`Contoh format:
              
Daftar Hadir:
Ahad, 4 Jan 2026
1. Pak Adit
2. Pak Imam

Guru yang izin/sakit:
1. Nida (Izin)
2. Bu Ani (Sakit)`}
                            className="w-full h-[500px] bg-[#0f0f0f]/50 p-4 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-primary/50 text-gray-300 font-mono text-sm leading-relaxed"
                        />
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-500 px-2">
                        <span>{text.length} karakter</span>
                        <span>{parsedData.result.length} guru terdeteksi</span>
                    </div>
                </div>

                {/* Preview Section */}
                <div className="space-y-4">
                    <div className="glass-card p-6 min-h-[500px] flex flex-col">
                        <h3 className="text-lg font-semibold mb-4 flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                                <RefreshCw size={18} className="text-primary" />
                                <span>Preview Hasil Parsing</span>
                            </div>
                            {loadingExisting && <span className="text-xs text-gray-500 animate-pulse">Cek duplikat...</span>}
                        </h3>

                        <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar">
                            {parsedData.result.length === 0 && parsedData.notFound.length === 0 ? (
                                <div className="text-center text-gray-600 py-12 flex flex-col items-center">
                                    <ArrowRight size={32} className="mb-2 opacity-20" />
                                    <p>Mulai ketik atau tempel teks dari WhatsApp</p>
                                </div>
                            ) : (
                                <>
                                    {/* Stats Summary */}
                                    <div className="grid grid-cols-3 gap-2 mb-4">
                                        <div className="bg-emerald-500/10 rounded-lg p-2 text-center border border-emerald-500/10">
                                            <span className="block text-xl font-bold text-emerald-400">
                                                {parsedData.result.filter(x => x.status === 'HADIR').length}
                                            </span>
                                            <span className="text-[10px] uppercase text-emerald-500/60">Hadir</span>
                                        </div>
                                        <div className="bg-yellow-500/10 rounded-lg p-2 text-center border border-yellow-500/10">
                                            <span className="block text-xl font-bold text-yellow-400">
                                                {parsedData.result.filter(x => x.status === 'IZIN').length}
                                            </span>
                                            <span className="text-[10px] uppercase text-yellow-500/60">Izin</span>
                                        </div>
                                        <div className="bg-red-500/10 rounded-lg p-2 text-center border border-red-500/10">
                                            <span className="block text-xl font-bold text-red-400">
                                                {parsedData.result.filter(x => x.status === 'ALPHA').length}
                                            </span>
                                            <span className="text-[10px] uppercase text-red-500/60">Alpha</span>
                                        </div>
                                    </div>

                                    {/* Unknown Names */}
                                    {parsedData.notFound.length > 0 && (
                                        <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 mb-4 animate-pulse">
                                            <div className="flex items-center space-x-2 text-red-400 text-sm font-medium mb-1">
                                                <AlertTriangle size={14} />
                                                <span>Nama tidak dikenal ({parsedData.notFound.length})</span>
                                            </div>
                                            <div className="flex flex-wrap gap-1">
                                                {parsedData.notFound.map((name, i) => (
                                                    <span key={i} className="bg-red-500/20 text-red-300 px-2 py-0.5 rounded text-xs">{name}</span>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* List */}
                                    {parsedData.result.map((item, idx) => {
                                        const isDuplicate = existingIds.has(item.teacher_id);
                                        return (
                                            <div key={idx} className={`flex items-center justify-between p-3 rounded-lg border transition-colors group ${isDuplicate
                                                    ? 'bg-orange-500/10 border-orange-500/30 hover:bg-orange-500/20' // Duplicate Style
                                                    : 'bg-white/5 border-white/5 hover:bg-white/10' // Normal Style
                                                }`}>
                                                <div className="flex items-center space-x-3">
                                                    <div className={`w-1 h-8 rounded-full ${item.status === 'HADIR' ? 'bg-emerald-500' :
                                                        item.status === 'IZIN' ? 'bg-yellow-500' : 'bg-red-500'
                                                        }`} />
                                                    <div>
                                                        <div className="flex items-center space-x-2">
                                                            <p className="font-medium text-sm">{item.name}</p>
                                                            {isDuplicate && (
                                                                <span className="text-[10px] bg-orange-500 text-black px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                                                                    <AlertCircle size={10} /> Data Ada
                                                                </span>
                                                            )}
                                                        </div>
                                                        {item.note && <p className="text-xs text-gray-400 italic">{item.note}</p>}
                                                    </div>
                                                </div>
                                                <Badge status={item.status} />
                                            </div>
                                        );
                                    })}
                                </>
                            )}
                        </div>

                        <div className="pt-4 border-t border-white/5 mt-auto">
                            {status === 'success' ? (
                                <div className="bg-emerald-500/20 text-emerald-400 p-3 rounded-xl flex items-center justify-center space-x-2">
                                    <CheckCircle size={20} />
                                    <span>Data berhasil disimpan!</span>
                                </div>
                            ) : (
                                <button
                                    onClick={handleSave}
                                    disabled={parsedData.result.length === 0 || status === 'saving'}
                                    className="w-full bg-primary hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_30px_rgba(16,185,129,0.4)] flex items-center justify-center space-x-2"
                                >
                                    {status === 'saving' ? (
                                        <Loader2 className="animate-spin" />
                                    ) : (
                                        <>
                                            <Save size={18} />
                                            <span>Simpan Kehadiran</span>
                                        </>
                                    )}
                                </button>
                            )}
                            {status === 'error' && (
                                <p className="text-red-400 text-xs text-center mt-2">{errorMessage}</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UploadRekap;
