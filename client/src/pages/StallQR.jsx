import React from 'react';
import QRCode from 'react-qr-code';
import { motion } from 'framer-motion';

const StallQR = () => {
    // This string must exactly match FINAL_QR_SECRET from the backend
    const secret = import.meta.env.VITE_FINAL_QR_SECRET || 'stall-verified-secret';

    return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-slate-100 font-sans relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(circle, #fcd34d 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-yellow-400/20 rounded-full blur-[100px]"></div>

            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white/10 backdrop-blur-xl border border-white/20 p-8 md:p-12 rounded-[2rem] shadow-2xl relative z-10 text-center max-w-md w-full"
            >
                <div className="mb-8">
                    <h1 className="text-3xl font-gaming text-yellow-400 mb-2 drop-shadow-md">STALL QR CODE</h1>
                    <p className="text-slate-400 text-sm font-bold tracking-widest uppercase">Target Verification Point</p>
                </div>

                <div className="bg-white p-6 rounded-3xl mx-auto shadow-inner inline-block aspect-square w-64 h-64 border-4 border-slate-200 relative mb-8">
                    {/* Decorative scanner corners */}
                    <div className="absolute top-2 left-2 w-6 h-6 border-t-4 border-l-4 border-yellow-400 rounded-tl-lg"></div>
                    <div className="absolute top-2 right-2 w-6 h-6 border-t-4 border-r-4 border-yellow-400 rounded-tr-lg"></div>
                    <div className="absolute bottom-2 left-2 w-6 h-6 border-b-4 border-l-4 border-yellow-400 rounded-bl-lg"></div>
                    <div className="absolute bottom-2 right-2 w-6 h-6 border-b-4 border-r-4 border-yellow-400 rounded-br-lg"></div>

                    <div className="w-full h-full flex items-center justify-center">
                        <QRCode
                            value={secret}
                            size={200}
                            bgColor="#ffffff"
                            fgColor="#0f172a" // slate-900
                            level="Q"
                        />
                    </div>
                </div>

                <div className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700/50">
                    <p className="text-xs text-slate-300 font-bold mb-1">INSTRUCTIONS</p>
                    <p className="text-sm text-slate-400">
                        Open <span className="text-yellow-400 font-mono bg-slate-900 px-2 rounded">http://localhost:5173</span> on your phone and scan this code from your physical computer screen to complete the final capture.
                    </p>
                </div>
            </motion.div>
        </div>
    );
};

export default StallQR;
