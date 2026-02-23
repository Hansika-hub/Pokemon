import React, { useState } from 'react';
import { useGame } from '../context/GameContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const Home = () => {
    const [name, setName] = useState('');
    const { register, loading, error } = useGame();
    const navigate = useNavigate();

    const handleStart = async (e) => {
        e.preventDefault();
        if (!name.trim()) return;

        const success = await register(name);
        if (success) {
            navigate('/map');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 p-4 relative overflow-hidden text-slate-100">
            {/* Animated Background Decor */}
            <div className="absolute inset-0 opacity-20 pointer-events-none">
                <div className="absolute top-10 left-10 w-96 h-96 bg-blue-500 rounded-full blur-[100px] animate-pulse"></div>
                <div className="absolute bottom-10 right-10 w-[500px] h-[500px] bg-rose-600 rounded-full blur-[120px] animate-pulse delay-1000"></div>
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-amber-400 rounded-full blur-[150px] opacity-30 mix-blend-screen"></div>
            </div>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full max-w-md bg-white/10 backdrop-blur-2xl rounded-[2rem] shadow-[0_20px_60px_rgba(0,0,0,0.5)] border border-white/20 p-8 text-center relative z-10"
            >
                <motion.div
                    initial={{ scale: 0.8, rotate: -5 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: "spring", stiffness: 200, damping: 15 }}
                    className="mb-10"
                >
                    <div className="w-24 h-24 mx-auto mb-4 bg-gradient-to-br from-yellow-300 to-amber-500 rounded-3xl rotate-12 flex items-center justify-center shadow-2xl shadow-yellow-500/30">
                        <img src="https://img.icons8.com/color/96/pokeball--v1.png" className="-rotate-12 w-16 h-16 drop-shadow-md" />
                    </div>
                    <h1 className="text-5xl font-gaming mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-400 to-rose-400 drop-shadow-sm tracking-tighter">
                        PokéPath
                    </h1>
                    <p className="text-slate-400 font-bold tracking-widest text-sm uppercase">Real-World Adventure</p>
                </motion.div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mb-6 p-4 bg-rose-500/20 text-rose-300 rounded-2xl text-sm font-bold border border-rose-500/30"
                    >
                        {error}
                    </motion.div>
                )}

                <form onSubmit={handleStart} className="flex flex-col gap-5">
                    <div className="relative group">
                        <input
                            type="text"
                            placeholder="Enter Trainer Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full p-5 pl-14 bg-slate-800/50 border-2 border-slate-700/50 rounded-2xl focus:border-yellow-400 focus:ring-4 focus:ring-yellow-400/20 outline-none text-xl transition-all font-sans placeholder:text-slate-600 font-bold"
                            disabled={loading}
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 absolute left-5 top-1/2 transform -translate-y-1/2 text-slate-500 group-focus-within:text-yellow-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                    </div>

                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={loading || !name.trim()}
                        className="w-full bg-gradient-to-r from-yellow-400 to-amber-500 text-slate-900 font-bold py-5 px-6 rounded-2xl text-xl shadow-[0_10px_30px_rgba(251,191,36,0.3)] hover:shadow-[0_10px_40px_rgba(251,191,36,0.5)] transition-all disabled:opacity-50 disabled:cursor-not-allowed font-gaming tracking-widest uppercase border-b-4 border-amber-600"
                    >
                        {loading ? 'Starting...' : 'START JOURNEY'}
                    </motion.button>
                </form>
            </motion.div>

            <p className="absolute bottom-6 text-slate-600 text-xs font-bold uppercase tracking-widest">© 2026 PokéPath</p>
        </div>
    );
};

export default Home;
