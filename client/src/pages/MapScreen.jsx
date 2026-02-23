import React, { useEffect, useState, useRef } from 'react';
import Map, { Marker, GeolocateControl, NavigationControl, Source, Layer } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Scanner } from '@yudiel/react-qr-scanner';
import { useGame } from '../context/GameContext';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Navigation, Scan, Zap, LogOut } from 'lucide-react';

const MAP_STYLE = "https://basemaps.cartocdn.com/gl/voyager-gl-style/style.json";

const calculateDistance = (lat1, lon1, lat2, lon2) => {
    if ([lat1, lon1, lat2, lon2].some((coord) => coord == null)) return Infinity;
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lon2 - lon1) * Math.PI / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c;
}

const MapScreen = () => {
    const { targetPokemon, requiresQr, isCompleted, capture } = useGame();
    const navigate = useNavigate();
    const mapRef = useRef(null);
    const [viewState, setViewState] = useState({
        latitude: 12.9716,
        longitude: 77.5946,
        zoom: 16,
        pitch: 45
    });
    const [userLocation, setUserLocation] = useState(null);
    const [distance, setDistance] = useState(null);
    const [showCaptureModal, setShowCaptureModal] = useState(false);
    const [capturing, setCapturing] = useState(false);
    const [captureError, setCaptureError] = useState(null);
    const [qrContent, setQrContent] = useState('');

    // DEMO MODE: Set to true to enable map clicking to teleport
    const [demoMode, setDemoMode] = useState(true);

    useEffect(() => {
        if (!navigator.geolocation) return;

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                // Auto-sync in non-demo mode or first load
                if (!demoMode || !userLocation) {
                    setUserLocation({ latitude, longitude });
                }
            },
            (err) => console.error(err),
            { enableHighAccuracy: true, maximumAge: 10000, timeout: 5000 }
        );

        return () => navigator.geolocation.clearWatch(watchId);
    }, [demoMode, userLocation]);

    useEffect(() => {
        if (targetPokemon && userLocation && mapRef.current) {
            // Adjust bounds to fit both points if distance is large
            const dist = calculateDistance(userLocation.latitude, userLocation.longitude, targetPokemon.latitude, targetPokemon.longitude);
            if (dist > 100) {
                const minLng = Math.min(userLocation.longitude, targetPokemon.longitude);
                const maxLng = Math.max(userLocation.longitude, targetPokemon.longitude);
                const minLat = Math.min(userLocation.latitude, targetPokemon.latitude);
                const maxLat = Math.max(userLocation.latitude, targetPokemon.latitude);

                mapRef.current.fitBounds(
                    [[minLng, minLat], [maxLng, maxLat]],
                    { padding: 100, duration: 1000 }
                );
            } else {
                setViewState(prev => ({
                    ...prev,
                    latitude: targetPokemon.latitude,
                    longitude: targetPokemon.longitude,
                    zoom: 18,
                    transitionDuration: 1000
                }));
            }
        } else if (targetPokemon && !userLocation) {
            setViewState(prev => ({
                ...prev,
                latitude: targetPokemon.latitude,
                longitude: targetPokemon.longitude,
                zoom: 17
            }));
            if (demoMode) {
                setUserLocation({
                    latitude: targetPokemon.latitude - 0.001,
                    longitude: targetPokemon.longitude - 0.001
                });
            }
        }
    }, [targetPokemon, demoMode]);

    useEffect(() => {
        if (userLocation && targetPokemon) {
            const dist = calculateDistance(userLocation.latitude, userLocation.longitude, targetPokemon.latitude, targetPokemon.longitude);
            setDistance(dist);
        }
    }, [userLocation, targetPokemon]);

    const handleMapClick = (evt) => {
        if (demoMode) {
            const { lat, lng } = evt.lngLat;
            setUserLocation({ latitude: lat, longitude: lng });
        }
    };

    const handleCapture = async () => {
        if (!userLocation || !targetPokemon) return;
        if (requiresQr && !qrContent.trim()) {
            setCaptureError('QR code is required!');
            return;
        }

        setCapturing(true);
        setCaptureError(null);

        setTimeout(async () => {
            const result = await capture(
                userLocation.latitude,
                userLocation.longitude,
                requiresQr ? qrContent.trim() : null
            );
            setCapturing(false);
            if (result.success) {
                setShowCaptureModal(false);
                setQrContent('');
                if (result.isCompleted) {
                    navigate('/leaderboard');
                }
            } else {
                setCaptureError(result.message);
            }
        }, 800);
    };

    const handleLogout = () => {
        localStorage.removeItem('playerId');
        navigate('/');
    };

    if (isCompleted) {
        return (
            <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-green-400 to-green-600 min-h-screen text-white text-center">
                <h1 className="text-5xl font-gaming mb-4 drop-shadow-lg">Journey Completed!</h1>
                <p className="text-xl mb-8 font-sans font-bold">You caught them all!</p>
                <button
                    onClick={() => navigate('/leaderboard')}
                    className="bg-white text-green-600 px-8 py-4 rounded-full font-bold text-xl shadow-2xl hover:scale-105 transition-transform"
                >
                    View Leaderboard
                </button>
            </div>
        )
    }

    return (
        <div className="flex flex-col h-screen relative bg-slate-900 overflow-hidden">
            {/* Top Bar */}
            <div className="absolute top-0 left-0 right-0 p-4 z-20 flex justify-between items-start pointer-events-none">
                <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg pointer-events-auto border-2 border-yellow-400">
                    <p className="font-gaming text-sm text-yellow-600">PokéPath</p>
                </div>
                <button onClick={handleLogout} className="bg-red-500/90 text-white p-3 rounded-full shadow-lg pointer-events-auto hover:bg-red-600 transition border-2 border-red-700">
                    <LogOut size={16} />
                </button>
            </div>

            <div className="flex-1 relative">
                <Map
                    ref={mapRef}
                    {...viewState}
                    onMove={evt => setViewState(evt.viewState)}
                    onClick={handleMapClick}
                    mapStyle={MAP_STYLE}
                    cursor={demoMode ? 'crosshair' : 'auto'}
                >
                    <NavigationControl position="top-right" style={{ marginTop: '60px' }} />
                    <GeolocateControl
                        position="top-right"
                        trackUserLocation={!demoMode}
                        onGeolocate={(e) => {
                            if (!demoMode) setUserLocation({ latitude: e.coords.latitude, longitude: e.coords.longitude });
                        }}
                    />

                    {targetPokemon && (
                        <Marker latitude={targetPokemon.latitude} longitude={targetPokemon.longitude} anchor="bottom">
                            <div className="flex flex-col items-center animate-bounce-slow">
                                <div className="absolute -inset-4 bg-yellow-400/30 rounded-full blur-xl animate-pulse"></div>
                                <img
                                    src={targetPokemon.imageUrl || "https://img.icons8.com/color/96/pokeball--v1.png"}
                                    alt={targetPokemon.name}
                                    className="w-20 h-20 drop-shadow-[0_15px_15px_rgba(0,0,0,0.6)] relative z-10"
                                />
                                <div className="bg-slate-900/90 backdrop-blur-md px-4 py-1.5 rounded-full shadow-2xl text-xs font-bold mt-2 text-white border-2 border-yellow-400">
                                    {targetPokemon.name}
                                </div>
                            </div>
                        </Marker>
                    )}

                    {userLocation && (
                        <Marker latitude={userLocation.latitude} longitude={userLocation.longitude} anchor="center">
                            <div className="relative flex items-center justify-center pointer-events-none">
                                <div className="absolute w-12 h-12 bg-blue-500/30 rounded-full animate-ping"></div>
                                <div className="w-6 h-6 bg-blue-600 rounded-full border-4 border-white shadow-xl z-10 text-white flex items-center justify-center">
                                    <Navigation size={12} fill="currentColor" className="rotate-45" />
                                </div>
                            </div>
                        </Marker>
                    )}

                    {userLocation && targetPokemon && (
                        <Source id="polyline" type="geojson" data={{
                            type: 'Feature',
                            properties: {},
                            geometry: {
                                type: 'LineString',
                                coordinates: [
                                    [userLocation.longitude, userLocation.latitude],
                                    [targetPokemon.longitude, targetPokemon.latitude]
                                ]
                            }
                        }}>
                            <Layer
                                id="lineLayer"
                                type="line"
                                layout={{ "line-join": "round", "line-cap": "round" }}
                                paint={{
                                    "line-color": "#3B82F6",
                                    "line-width": 6,
                                    "line-opacity": 0.8,
                                    "line-dasharray": [2, 2]
                                }}
                            />
                        </Source>
                    )}
                </Map>
            </div>

            {/* HUD Overlay */}
            <motion.div
                initial={{ y: 100 }} animate={{ y: 0 }}
                className="absolute bottom-0 left-0 right-0 p-4 z-20 pointer-events-none pb-8"
            >
                <div className="absolute -top-16 right-4 pointer-events-auto">
                    <button
                        onClick={() => setDemoMode(!demoMode)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold shadow-xl border-2 transition-all ${demoMode ? 'bg-yellow-400 text-black border-yellow-600 animate-pulse' : 'bg-slate-800 text-slate-300 border-slate-600'}`}
                    >
                        <Zap size={14} />
                        {demoMode ? 'DEMO: ON' : 'DEMO: OFF'}
                    </button>
                </div>

                <div className="bg-white/95 backdrop-blur-xl rounded-3xl p-5 shadow-[0_-10px_40px_rgba(0,0,0,0.2)] border-2 border-white/40 pointer-events-auto flex justify-between items-center transition-all">
                    <div className="flex items-center gap-5">
                        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center border-2 border-slate-200 overflow-hidden shadow-inner relative">
                            {targetPokemon ? (
                                <img src={targetPokemon.imageUrl} className="w-20 h-20 object-contain drop-shadow-md z-10" />
                            ) : (
                                <span className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-br from-yellow-400 to-red-500">?</span>
                            )}
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mb-1 flex items-center gap-1">
                                <MapPin size={12} /> Target Status
                            </p>
                            <h2 className="text-2xl font-bold text-slate-900 font-gaming tracking-wide leading-none">
                                {targetPokemon?.name || "Loading..."}
                            </h2>
                            <div className="flex items-center gap-2 mt-2">
                                <div className={`w-2.5 h-2.5 rounded-full shadow-inner ${distance ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`}></div>
                                <p className="text-slate-700 text-sm font-bold font-mono bg-slate-100 px-2 py-0.5 rounded-md">
                                    {distance ? `${Math.round(distance)}m AWAY` : "LOCATING..."}
                                </p>
                            </div>
                        </div>
                    </div>

                    {targetPokemon && (
                        <button
                            onClick={() => setShowCaptureModal(true)}
                            disabled={!distance || distance > (targetPokemon?.unlockRadius || 15)}
                            className={`px-8 py-5 flex items-center gap-2 rounded-2xl font-bold text-white shadow-xl transition-all font-gaming text-sm ${(!distance || distance > (targetPokemon?.unlockRadius || 15))
                                ? 'bg-slate-300 cursor-not-allowed text-slate-500'
                                : 'bg-gradient-to-br from-red-500 to-rose-600 hover:scale-105 active:scale-95 animate-pulse shadow-rose-900/50 border-b-4 border-rose-700'
                                }`}
                        >
                            <Scan size={18} />
                            {distance && distance <= (targetPokemon?.unlockRadius || 15) ? "CAPTURE" : "LOCKED"}
                        </button>
                    )}
                </div>
            </motion.div>

            {/* Capture Modal */}
            <AnimatePresence>
                {showCaptureModal && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-md p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 50 }}
                            className="bg-white rounded-[2rem] p-8 w-full max-w-md text-center relative overflow-hidden shadow-2xl border-4 border-yellow-400 flex flex-col items-center"
                        >
                            <div className="absolute top-0 left-0 w-full h-8 bg-gradient-to-r from-blue-500 via-yellow-400 to-red-500"></div>

                            <h3 className="text-3xl font-bold mt-4 mb-2 text-slate-900 font-gaming tracking-wider">WILD ENCOUNTER!</h3>

                            <div className="relative w-48 h-48 mx-auto mb-6 flex justify-center items-center">
                                <div className="absolute inset-0 bg-yellow-100 rounded-full blur-3xl animate-pulse"></div>
                                <img
                                    src={targetPokemon?.imageUrl}
                                    alt={targetPokemon?.name}
                                    className={`w-40 h-40 object-contain relative z-10 drop-shadow-2xl ${capturing ? 'animate-ping' : 'animate-bounce-slow'}`}
                                />
                            </div>

                            {requiresQr && (
                                <div className="w-full mb-6 relative">
                                    <div className="rounded-2xl overflow-hidden border-4 border-slate-200 bg-slate-100 mb-2 relative aspect-[4/3]">
                                        <Scanner
                                            onScan={(result) => {
                                                if (result && result.length > 0) {
                                                    setQrContent(result[0].rawValue);
                                                    setCaptureError(null);
                                                }
                                            }}
                                        />
                                        <div className="absolute inset-0 pointer-events-none border-[12px] border-slate-900/10 rounded-2xl z-10 box-border"></div>
                                    </div>
                                    {qrContent ? (
                                        <div className="bg-emerald-100 text-emerald-700 p-3 rounded-xl font-bold text-sm w-full border border-emerald-200 flex items-center justify-center gap-2">
                                            <Zap size={16} /> Scanned: {qrContent}
                                        </div>
                                    ) : (
                                        <p className="text-sm text-slate-500 font-bold uppercase tracking-wider">
                                            Scan Stall QR Code
                                        </p>
                                    )}
                                </div>
                            )}

                            {captureError && (
                                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="text-rose-600 mb-6 font-bold bg-rose-50 px-4 py-3 rounded-xl border border-rose-200 text-sm w-full">
                                    {captureError}
                                </motion.div>
                            )}

                            <div className="flex gap-4 w-full">
                                <button
                                    onClick={() => {
                                        setShowCaptureModal(false);
                                        setQrContent('');
                                        setCaptureError(null);
                                    }}
                                    className="flex-1 py-4 text-slate-500 font-bold bg-slate-100 rounded-2xl hover:bg-slate-200 transition-colors font-gaming text-sm"
                                    disabled={capturing}
                                >
                                    RUN AWAY
                                </button>
                                <button
                                    onClick={handleCapture}
                                    disabled={capturing || (requiresQr && !qrContent)}
                                    className="flex-[2] py-4 bg-gradient-to-b from-red-500 to-rose-600 text-white font-bold rounded-2xl shadow-xl hover:brightness-110 active:scale-95 transition-all font-gaming text-sm flex items-center justify-center gap-2 border-b-4 border-rose-800 disabled:opacity-50 disabled:grayscale"
                                >
                                    <img src="https://img.icons8.com/color/96/pokeball--v1.png" className={`w-5 h-5 ${capturing ? 'animate-spin' : ''}`} />
                                    {capturing ? "THROWING..." : "THROW BALL"}
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MapScreen;
