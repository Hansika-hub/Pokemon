import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { GameProvider, useGame } from './context/GameContext';
import Home from './pages/Home';
import MapScreen from './pages/MapScreen';
import Leaderboard from './pages/Leaderboard';

import StallQR from './pages/StallQR';

const GameRoutes = () => {
  const { playerId, isCompleted } = useGame();

  return (
    <Routes>
      <Route path="/" element={!playerId ? <Home /> : <Navigate to="/map" />} />
      <Route path="/map" element={playerId ? <MapScreen /> : <Navigate to="/" />} />
      <Route path="/leaderboard" element={<Leaderboard />} />
      <Route path="/qr" element={<StallQR />} />
    </Routes>
  );
};

function App() {
  return (
    <GameProvider>
      <Router>
        <GameRoutes />
      </Router>
    </GameProvider>
  );
}

export default App;
