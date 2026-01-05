import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../utils/roleGuard';
import { Lock, ArrowRight, Loader2 } from 'lucide-react';

const Login = () => {
    const [pin, setPin] = useState('');
    const [error, setError] = useState(false);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = (e) => {
        e.preventDefault();
        setLoading(true);
        setError(false);

        // Simulate network delay for "premium" feel (optional)
        setTimeout(() => {
            const role = login(pin);
            if (role) {
                navigate('/');
            } else {
                setError(true);
                setPin('');
            }
            setLoading(false);
        }, 600);
    };

    return (
        <div className="min-h-screen grid place-items-center bg-[#050505] relative overflow-hidden">
            {/* Ambient backgrounds */}
            <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px]" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-blue-500/10 rounded-full blur-[120px]" />

            <div className="w-full max-w-md p-8 relative z-10 animate-in fade-in zoom-in duration-500">
                <div className="glass-card p-8 md:p-12 text-center border-none ring-1 ring-white/10">
                    <div className="mx-auto w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6 ring-1 ring-white/10 text-primary animate-pulse">
                        <Lock size={28} />
                    </div>

                    <h1 className="text-3xl font-bold bg-gradient-to-br from-white to-gray-400 bg-clip-text text-transparent mb-2">
                        Selamat Datang
                    </h1>
                    <p className="text-gray-500 mb-8">Masukkan PIN akses anda</p>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="relative group">
                            <input
                                type="password"
                                maxLength={4}
                                value={pin}
                                onChange={(e) => {
                                    if (/^\d*$/.test(e.target.value)) setPin(e.target.value);
                                    setError(false);
                                }}
                                className={`w-full bg-black/20 border-2 text-center text-3xl tracking-[1em] font-mono py-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-transparent transition-all placeholder:text-gray-700 ${error ? 'border-red-500/50 text-red-400' : 'border-white/5 text-white'
                                    }`}
                                placeholder="____"
                                autoFocus
                                disabled={loading}
                            />
                            {error && (
                                <p className="absolute -bottom-6 left-0 right-0 text-red-500 text-sm animate-shake">
                                    PIN tidak valid
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={loading || pin.length < 4}
                            className="w-full bg-primary hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-4 rounded-xl transition-all duration-300 transform active:scale-95 flex items-center justify-center space-x-2"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" />
                            ) : (
                                <>
                                    <span>Masuk Sistem</span>
                                    <ArrowRight size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-xs text-gray-600">
                        SMP NU Assalafie &copy; {new Date().getFullYear()}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
