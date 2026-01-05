import React from 'react';

const Badge = ({ children, status, className = '' }) => {
    const map = {
        HADIR: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
        IZIN: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
        ALPHA: 'bg-red-500/10 text-red-400 border border-red-500/20',
        SAKIT: 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
    };

    // Normalized status
    const s = (status || '').toUpperCase();
    const styles = map[s] || 'bg-gray-500/10 text-gray-400 border border-gray-500/20';

    return (
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${styles} ${className}`}>
            {children || status}
        </span>
    );
};

export default Badge;
