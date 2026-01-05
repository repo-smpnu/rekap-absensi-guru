import { useEffect, useState } from 'react';

const ROLE_KEY = 'smp_attendance_role';

export const ROLES = {
    ADMIN: 'admin',
    PIKET: 'piket',
    GURU: 'guru',
};

const PIN_MAP = {
    '1111': ROLES.ADMIN,
    '2222': ROLES.PIKET,
    '3333': ROLES.GURU,
};

// Internal implementation
const _login = (pin) => {
    const role = PIN_MAP[pin];
    if (role) {
        localStorage.setItem(ROLE_KEY, role);
        return role;
    }
    return null;
};

const _logout = () => {
    localStorage.removeItem(ROLE_KEY);
};

export const getRole = () => {
    return localStorage.getItem(ROLE_KEY);
};

export const useRole = () => {
    const [role, setRole] = useState(getRole());

    useEffect(() => {
        const handleStorageChange = () => setRole(getRole());
        // Listen to custom local event (for same tab) and storage event (cross tab)
        window.addEventListener('storage', handleStorageChange);
        const handleCustomChange = () => setRole(getRole());
        window.addEventListener('roleChange', handleCustomChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('roleChange', handleCustomChange);
        };
    }, []);

    return role;
};

// Helper to trigger update
const triggerUpdate = () => {
    window.dispatchEvent(new Event('roleChange'));
};

// Exported wrappers
export const login = (pin) => {
    const res = _login(pin);
    if (res) triggerUpdate();
    return res;
};

export const logout = () => {
    _logout();
    triggerUpdate();
};
