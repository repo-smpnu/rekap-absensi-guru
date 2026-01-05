import React, { useState, useEffect } from 'react';
import { getTeachers, addTeacher, updateTeacher, deleteTeacher } from '../services/teacherService';
import { useRole, ROLES } from '../utils/roleGuard';
import { Plus, Edit2, Trash2, Search, Save, X, Loader2, User, BookOpen } from 'lucide-react';
import TeacherRecapModal from '../components/TeacherRecapModal';

const Teachers = () => {
    const [teachers, setTeachers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({ name: '', keywords: '', subjects: '' });
    const [saving, setSaving] = useState(false);

    // For Recap Modal
    const [selectedTeacher, setSelectedTeacher] = useState(null);

    const role = useRole();
    const isAdmin = role === ROLES.ADMIN;

    const fetchTeachers = async () => {
        setLoading(true);
        const { data } = await getTeachers();
        if (data) setTeachers(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchTeachers();
    }, []);

    const filteredTeachers = teachers.filter(t =>
        t.name.toLowerCase().includes(search.toLowerCase())
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        // Process keywords from string to array
        const keywordsArray = formData.keywords.split(',').map(k => k.trim()).filter(k => k);
        const payload = {
            name: formData.name,
            keywords: keywordsArray,
            subjects: formData.subjects // Send subjects
        };

        let res;
        if (editingId) {
            res = await updateTeacher(editingId, payload);
        } else {
            res = await addTeacher(payload);
        }

        if (!res.error) {
            fetchTeachers();
            closeModal();
        }
        setSaving(false);
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation(); // Prevent opening modal
        if (window.confirm('Yakin hapus guru ini? Data kehadiran akan ikut terhapus (cascade)')) {
            await deleteTeacher(id);
            fetchTeachers();
        }
    };

    const openEditModal = (e, teacher = null) => {
        e.stopPropagation(); // Just edit, don't open recap
        if (teacher) {
            setEditingId(teacher.id);
            setFormData({
                name: teacher.name,
                keywords: (teacher.keywords || []).join(', '),
                subjects: teacher.subjects || '' // Populate subjects
            });
        } else {
            setEditingId(null);
            setFormData({ name: '', keywords: '', subjects: '' });
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setFormData({ name: '', keywords: '', subjects: '' });
        setEditingId(null);
    };

    return (
        <div className="space-y-6 animate-in fade-in duration-500 relative">
            <div className="flex items-center justify-between">
                <h2 className="text-3xl font-bold bg-gradient-to-r from-gray-100 to-gray-400 bg-clip-text text-transparent">
                    Data Guru
                </h2>

                {isAdmin && (
                    <button
                        onClick={(e) => openEditModal(e)}
                        className="bg-primary hover:bg-emerald-400 text-black font-bold px-4 py-2 rounded-lg flex items-center space-x-2 transition-transform active:scale-95"
                    >
                        <Plus size={18} />
                        <span>Tambah Guru</span>
                    </button>
                )}
            </div>

            {/* Filter */}
            <div className="relative group max-w-md">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-primary transition-colors" />
                <input
                    type="text"
                    placeholder="Cari guru..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full bg-black/30 border border-white/10 rounded-lg pl-10 pr-4 py-3 text-sm text-white outline-none focus:ring-1 focus:ring-primary"
                />
            </div>

            {/* Grid List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {loading ? (
                    <div className="col-span-full flex justify-center py-12">
                        <Loader2 className="animate-spin text-primary" />
                    </div>
                ) : filteredTeachers.map(teacher => (
                    <div
                        key={teacher.id}
                        onClick={() => setSelectedTeacher(teacher)} // Open Recaps
                        className="glass-card p-5 flex items-start justify-between group cursor-pointer hover:bg-white/5 transition-colors"
                    >
                        <div className="flex items-center space-x-4">
                            <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400 group-hover:bg-primary/20 group-hover:text-primary transition-colors">
                                <User size={20} />
                            </div>
                            <div>
                                <h3 className="font-semibold text-white">{teacher.name}</h3>
                                <p className="text-xs text-gray-500 mt-0.5">
                                    {teacher.keywords?.join(', ') || 'No keywords'}
                                </p>
                                {teacher.subjects && (
                                    <div className="flex items-center space-x-1 text-xs text-emerald-400 mt-1">
                                        <BookOpen size={10} />
                                        <span>{teacher.subjects}</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {isAdmin && (
                            <div className="flex space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={(e) => openEditModal(e, teacher)} className="p-2 hover:bg-white/10 rounded-lg text-blue-400 transition-colors">
                                    <Edit2 size={16} />
                                </button>
                                <button onClick={(e) => handleDelete(e, teacher.id)} className="p-2 hover:bg-white/10 rounded-lg text-red-400 transition-colors">
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Edit/Add Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={closeModal} />
                    <div className="glass-card w-full max-w-lg p-6 relative z-10 animate-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold">{editingId ? 'Edit Guru' : 'Tambah Guru Baru'}</h3>
                            <button onClick={closeModal} className="text-gray-400 hover:text-white"><X size={20} /></button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Nama Lengkap</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-1 focus:ring-primary outline-none"
                                    placeholder="Contoh: Bpk. Ahmad"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">Mata Pelajaran (Opsional)</label>
                                <input
                                    type="text"
                                    value={formData.subjects}
                                    onChange={e => setFormData({ ...formData, subjects: e.target.value })}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-1 focus:ring-primary outline-none"
                                    placeholder="Contoh: Matematika, IPA"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-400 mb-1">
                                    Kata Kunci Pencarian (Pisahkan koma)
                                    <span className="ml-2 text-[10px] text-gray-500">Untuk deteksi otomatis di WhatsApp</span>
                                </label>
                                <input
                                    type="text"
                                    value={formData.keywords}
                                    onChange={e => setFormData({ ...formData, keywords: e.target.value })}
                                    className="w-full bg-black/30 border border-white/10 rounded-lg px-4 py-2 text-white focus:ring-1 focus:ring-primary outline-none"
                                    placeholder="Contoh: ahmad, mad, pak ahmad"
                                />
                            </div>

                            <div className="flex justify-end space-x-3 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 rounded-lg hover:bg-white/5 text-gray-400 transition-colors"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="bg-primary hover:bg-emerald-400 text-black font-bold px-6 py-2 rounded-lg transition-transform active:scale-95 flex items-center space-x-2"
                                >
                                    {saving ? <Loader2 className="animate-spin" size={18} /> : <span>Simpan</span>}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Recap Modal */}
            {selectedTeacher && (
                <TeacherRecapModal
                    teacher={selectedTeacher}
                    onClose={() => setSelectedTeacher(null)}
                />
            )}
        </div>
    );
};

export default Teachers;
