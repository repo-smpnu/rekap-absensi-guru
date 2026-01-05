import React, { useState, useEffect, useMemo } from 'react';
import { getSchedules, addSchedule, deleteSchedule, updateSchedule } from '../services/scheduleService';
import { useTeacherMap } from '../hooks/useTeacherMap';
import { useRole, ROLES } from '../utils/roleGuard';
import { Trash2, Plus, Clock, User, CalendarDays, Pencil } from 'lucide-react';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu'];
const CLASSES = ['VII', 'VIII', 'IX'];

const Jadwal = () => {
    const [schedules, setSchedules] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedDay, setSelectedDay] = useState('Senin'); // Default day

    const { teachers } = useTeacherMap();
    const role = useRole();
    const isAdmin = role === ROLES.ADMIN;

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null); // Track editing ID
    const [formData, setFormData] = useState({
        day: 'Senin',
        class: 'VII',
        teacher_id: '',
        subject: '',
        periods: ''
    });

    const fetchSchedules = async () => {
        setLoading(true);
        const { data } = await getSchedules();
        if (data) setSchedules(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchSchedules();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Hapus jadwal ini?')) {
            await deleteSchedule(id);
            fetchSchedules();
        }
    };

    const handleEdit = (item) => {
        setEditingId(item.id);
        setFormData({
            day: item.day,
            class: item.class,
            teacher_id: item.teacher_id,
            subject: item.subject,
            periods: item.periods
        });
        setIsModalOpen(true);
    };

    const handleAdd = () => {
        setEditingId(null);
        setFormData({
            day: selectedDay,
            class: 'VII',
            teacher_id: '',
            subject: '',
            periods: ''
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await updateSchedule(editingId, formData);
            } else {
                await addSchedule(formData);
            }
            setIsModalOpen(false);
            setEditingId(null);
            setFormData({ day: selectedDay, class: 'VII', teacher_id: '', subject: '', periods: '' });
            fetchSchedules();
        } catch (error) {
            console.error("Error saving schedule:", error);
            alert("Gagal menyimpan jadwal.");
        }
    };

    // Filter by selected day and group by class
    const daySchedules = useMemo(() => {
        return schedules.filter(s => s.day.toLowerCase() === selectedDay.toLowerCase());
    }, [schedules, selectedDay]);

    const byClass = useMemo(() => {
        return CLASSES.reduce((acc, cls) => {
            // Sort by periods roughly (assuming format "1-2", "3")
            acc[cls] = daySchedules
                .filter(s => s.class === cls)
                .sort((a, b) => {
                    const getFirst = (p) => parseInt(p.split('-')[0]) || 0;
                    return getFirst(a.periods) - getFirst(b.periods);
                });
            return acc;
        }, {});
    }, [daySchedules]);

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
                    Jadwal Pelajaran
                </h2>
                {isAdmin && (
                    <button
                        onClick={handleAdd}
                        className="bg-primary hover:bg-emerald-400 text-black font-bold px-4 py-2 rounded-lg flex items-center space-x-2 transition-transform active:scale-95"
                    >
                        <Plus size={18} />
                        <span>Tambah Jadwal</span>
                    </button>
                )}
            </div>

            {/* Day Tabs */}
            <div className="flex space-x-2 overflow-x-auto pb-2 custom-scrollbar">
                {DAYS.map(day => (
                    <button
                        key={day}
                        onClick={() => setSelectedDay(day)}
                        className={`px-6 py-2 rounded-full font-bold whitespace-nowrap transition-all ${selectedDay === day
                            ? 'bg-primary text-black shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                            : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
                            }`}
                    >
                        {day}
                    </button>
                ))}
            </div>

            {/* Content */}
            {loading ? (
                <div className="py-20 text-center text-gray-500">Memuat jadwal...</div>
            ) : (
                <div className="space-y-8">
                    {CLASSES.map(cls => {
                        const items = byClass[cls] || [];
                        if (items.length === 0) return null;

                        return (
                            <div key={cls} className="space-y-3">
                                <div className="flex items-center space-x-3">
                                    <div className="h-8 w-8 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold text-sm border border-blue-500/30">
                                        {cls}
                                    </div>
                                    <h3 className="text-xl font-bold text-white">Kelas {cls}</h3>
                                    <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent"></div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                                    {items.map(item => (
                                        <div key={item.id} className="glass-card p-4 hover:bg-white/5 transition-colors group border border-white/5 relative">
                                            {isAdmin && (
                                                <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => handleEdit(item)}
                                                        className="p-1.5 text-blue-400 hover:bg-blue-500/10 rounded transition-colors"
                                                    >
                                                        <Pencil size={14} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(item.id)}
                                                        className="p-1.5 text-red-400 hover:bg-red-500/10 rounded transition-colors"
                                                    >
                                                        <Trash2 size={14} />
                                                    </button>
                                                </div>
                                            )}

                                            <div className="flex items-center space-x-2 text-primary font-mono text-xs mb-2">
                                                <div className="bg-primary/20 px-2 py-1 rounded flex items-center space-x-1">
                                                    <Clock size={12} />
                                                    <span>Jam {item.periods}</span>
                                                </div>
                                            </div>

                                            <h4 className="font-bold text-lg text-white mb-1 truncate" title={item.subject}>
                                                {item.subject}
                                            </h4>

                                            <div className="flex items-center space-x-2 text-sm text-gray-400">
                                                <User size={14} className="shrink-0" />
                                                <span className="truncate">{item.teachers?.name || 'Unknown'}</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        );
                    })}

                    {daySchedules.length === 0 && (
                        <div className="py-20 flex flex-col items-center justify-center text-gray-500 opacity-50">
                            <CalendarDays size={48} className="mb-4" />
                            <p>Tidak ada jadwal untuk hari {selectedDay}</p>
                        </div>
                    )}
                </div>
            )}

            {/* Modal Add/Edit */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
                    <div className="glass-card w-full max-w-lg p-6 relative z-10 animate-in zoom-in-95 duration-200">
                        <h3 className="text-xl font-bold mb-4">{editingId ? 'Edit Jadwal' : 'Tambah Jadwal Baru'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1">Hari</label>
                                    <select
                                        value={formData.day}
                                        onChange={e => setFormData({ ...formData, day: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-primary"
                                    >
                                        {DAYS.map(d => <option key={d} value={d} className="bg-[#1e1e1e]">{d}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-medium text-gray-400 mb-1">Kelas</label>
                                    <select
                                        value={formData.class}
                                        onChange={e => setFormData({ ...formData, class: e.target.value })}
                                        className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-primary"
                                    >
                                        {CLASSES.map(c => <option key={c} value={c} className="bg-[#1e1e1e]">{c}</option>)}
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Mata Pelajaran</label>
                                <input
                                    type="text" required
                                    value={formData.subject}
                                    onChange={e => setFormData({ ...formData, subject: e.target.value })}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="Matematika"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Guru Pengampu</label>
                                <select
                                    value={formData.teacher_id}
                                    onChange={e => setFormData({ ...formData, teacher_id: e.target.value })}
                                    required
                                    className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-primary"
                                >
                                    <option value="" className="bg-[#1e1e1e] text-gray-500">Pilih Guru</option>
                                    {teachers.map(t => (
                                        <option key={t.id} value={t.id} className="bg-[#1e1e1e]">{t.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Jam Ke (Periods)</label>
                                <input
                                    type="text" required
                                    value={formData.periods}
                                    onChange={e => setFormData({ ...formData, periods: e.target.value })}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-primary"
                                    placeholder="1-2"
                                />
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 rounded-lg hover:bg-white/5 text-gray-400 transition-colors">Batal</button>
                                <button type="submit" className="bg-primary hover:bg-emerald-400 text-black font-bold px-6 py-2 rounded-lg">{editingId ? 'Simpan Perubahan' : 'Simpan'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Jadwal;
