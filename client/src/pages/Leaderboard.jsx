import React, { useEffect, useState } from 'react';
import { useGame } from '../context/GameContext';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronLeft, Trophy, Medal, Timer } from 'lucide-react';

const Leaderboard = () => {
    const { leaderboard } = useGame();
    const [localLeaderboard, setLocalLeaderboard] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchLeaderboard = async () => {
            try {
                const res = await api.get('/leaderboard');
                setLocalLeaderboard(res.data);
            } catch (e) {
                console.error(e);
            }
        };
        fetchLeaderboard();
    }, []);

    useEffect(() => {
        if (leaderboard.length > 0) {
            setLocalLeaderboard(leaderboard);
        }
    }, [leaderboard]);

    const formatTime = (ms) => {
        if (!ms) return '--:--';
        const seconds = Math.floor(ms / 1000);
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="min-h-screen bg-slate-900 text-slate-100 p-6 font-sans relative overflow-hidden flex flex-col items-center">
            {/* Background patterns */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(circle, #fcd34d 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>

            <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-yellow-400/20 rounded-full blur-[120px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-blue-500/20 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="w-full max-w-lg relative z-10 flex-1 flex flex-col pt-8">
                <button
                    onClick={() => navigate('/map')}
                    className="mb-8 text-slate-400 hover:text-white flex items-center gap-2 transition-all font-bold text-sm bg-slate-800/50 self-start px-4 py-2 rounded-full border border-slate-700 hover:bg-slate-700"
                >
                    <ChevronLeft size={16} /> BACK TO MAP
                </button>

                <div className="text-center mb-12 relative">
                    <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-32 h-32 bg-yellow-400/20 blur-2xl rounded-full"></div>
                    <Trophy size={48} className="mx-auto text-yellow-500 mb-4 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]" />
                    <h1 className="text-5xl font-gaming mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-400 to-yellow-500 drop-shadow-lg tracking-wider">HALL OF FAME</h1>
                    <p className="text-slate-400 tracking-[0.2em] text-xs uppercase font-bold mt-2">Top Trainers Globally</p>
                </div>

                <div className="flex flex-col gap-4">
                    {localLeaderboard.map((entry, index) => (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1, duration: 0.5, type: 'spring' }}
                            key={index}
                            className={`flex justify-between items-center p-5 rounded-[2rem] border backdrop-blur-xl shadow-2xl relative overflow-hidden group hover:scale-[1.02] transition-transform ${index === 0 ? 'bg-gradient-to-r from-yellow-500/10 to-amber-500/10 border-yellow-500/50 shadow-yellow-500/20' :
                                    index === 1 ? 'bg-slate-800/80 border-slate-400/50 shadow-slate-400/10' :
                                        index === 2 ? 'bg-slate-800/60 border-orange-500/40 shadow-orange-500/10' : 'bg-slate-800/40 border-slate-700'
                                }`}
                        >
                            {/* Shine effect */}
                            <div className="absolute top-0 -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent to-white opacity-5 group-hover:animate-shine"></div>

                            <div className="flex items-center gap-5 z-10">
                                <div className={`w-14 h-14 flex items-center justify-center rounded-2xl text-2xl font-gaming shadow-inner relative overflow-hidden ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-600 text-slate-900 border-2 border-yellow-300' :
                                        index === 1 ? 'bg-gradient-to-br from-slate-300 to-slate-500 text-slate-900 border-2 border-slate-200' :
                                            index === 2 ? 'bg-gradient-to-br from-orange-400 to-rose-600 text-slate-100 border-2 border-orange-300' : 'bg-slate-800 text-slate-500 border border-slate-700'
                                    }`}>
                                    {index < 3 ? <Medal size={24} className={index === 0 ? 'text-amber-900' : index === 1 ? 'text-slate-800' : 'text-rose-100'} /> : `#${index + 1}`}
                                </div>
                                <div className="flex flex-col">
                                    <span className={`font-bold text-xl tracking-tight ${index === 0 ? 'text-yellow-400' : 'text-slate-100'}`}>{entry.name}</span>
                                    <span className="text-xs text-slate-500 uppercase tracking-widest font-bold">Trainer</span>
                                </div>
                            </div>
                            <div className="flex flex-col items-end z-10">
                                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                                    <Timer size={12} />
                                    <span className="text-[10px] uppercase font-bold tracking-widest">Time</span>
                                </div>
                                <span className="font-mono text-2xl text-white font-bold tracking-tighter bg-slate-900/50 px-3 py-1 rounded-xl shadow-inner border border-slate-700/50">{formatTime(entry.completionTime)}</span>
                            </div>
                        </motion.div>
                    ))}

                    {localLeaderboard.length === 0 && (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="p-12 text-center text-slate-500 border-2 border-dashed border-slate-700/50 rounded-[2rem] bg-slate-800/20 backdrop-blur-sm">
                            <Trophy size={32} className="mx-auto mb-4 opacity-50" />
                            <p className="font-bold text-lg">The Path is Empty</p>
                            <p className="text-sm mt-1">Be the first to complete the journey!</p>
                        </motion.div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Leaderboard;
