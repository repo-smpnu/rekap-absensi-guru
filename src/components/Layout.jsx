import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Upload,
    FileText,
    Calendar,
    Users,
    LogOut,
    Menu,
    X,
    PieChart,
    BarChart3
} from 'lucide-react';
import { useRole, logout, ROLES } from '../utils/roleGuard';

const NavItem = ({ to, icon: Icon, label, onClick }) => (
    <NavLink
        to={to}
        onClick={onClick}
        className={({ isActive }) =>
            `flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 group ${isActive
                ? 'bg-primary/20 text-primary shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                : 'text-gray-400 hover:text-gray-100 hover:bg-white/5'
            }`
        }
    >
        <Icon size={20} className="group-hover:scale-110 transition-transform duration-300" />
        <span className="font-medium">{label}</span>
    </NavLink>
);

const Layout = () => {
    const role = useRole();
    const navigate = useNavigate();
    const [isMobileOpen, setIsMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const menuItems = [
        { to: '/', icon: LayoutDashboard, label: 'Dashboard', roles: [ROLES.ADMIN, ROLES.PIKET, ROLES.GURU] },
        { to: '/upload', icon: Upload, label: 'Upload Rekap', roles: [ROLES.ADMIN, ROLES.PIKET] },
        { to: '/data', icon: FileText, label: 'Data Kehadiran', roles: [ROLES.ADMIN, ROLES.PIKET, ROLES.GURU] },
        { to: '/rekap', icon: PieChart, label: 'Rekap Bulanan', roles: [ROLES.ADMIN, ROLES.PIKET, ROLES.GURU] },
        { to: '/rekap-jp', icon: BarChart3, label: 'Rekap JP', roles: [ROLES.ADMIN] },
        { to: '/teachers', icon: Users, label: 'Data Guru', roles: [ROLES.ADMIN, ROLES.PIKET, ROLES.GURU] },
        { to: '/jadwal', icon: Calendar, label: 'Jadwal Pelajaran', roles: [ROLES.ADMIN, ROLES.PIKET, ROLES.GURU] },
    ];

    const filteredMenu = menuItems.filter(item => item.roles.includes(role));

    return (
        <div className="flex min-h-screen bg-[#0f0f0f] text-gray-100 overflow-hidden relative">
            {/* Mobile Backdrop */}
            {isMobileOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    onClick={() => setIsMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-out border-r border-white/5 bg-[#0f0f0f]/80 backdrop-blur-xl lg:translate-x-0 ${isMobileOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex flex-col h-full p-4">
                    <div className="flex items-center justify-between mb-8 px-2 mt-2">
                        <div>
                            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-emerald-400 bg-clip-text text-transparent">
                                Absensi
                            </h1>
                            <p className="text-xs text-gray-500 tracking-wider">SMP NU ASSALAFIE</p>
                        </div>
                        <button className="lg:hidden" onClick={() => setIsMobileOpen(false)}>
                            <X size={24} />
                        </button>
                    </div>

                    <nav className="flex-1 space-y-2">
                        {filteredMenu.map((item) => (
                            <NavItem
                                key={item.to}
                                {...item}
                                onClick={() => setIsMobileOpen(false)}
                            />
                        ))}
                    </nav>

                    <div className="pt-4 border-t border-white/5">
                        <div className="bg-white/5 rounded-xl p-4 mb-4">
                            <p className="text-xs text-gray-400 mb-1">Log in sebagai</p>
                            <p className="font-semibold text-primary capitalize">{role}</p>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="flex items-center w-full space-x-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
                        >
                            <LogOut size={20} />
                            <span>Keluar</span>
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto h-screen relative">
                <div className="lg:hidden flex items-center justify-between p-4 sticky top-0 z-30 bg-[#0f0f0f]/80 backdrop-blur-md border-b border-white/5">
                    <button onClick={() => setIsMobileOpen(true)} className="p-2">
                        <Menu size={24} />
                    </button>
                    <span className="font-semibold">SMP NU Assalafie</span>
                    <div className="w-8" />
                </div>

                <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-6">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default Layout;
