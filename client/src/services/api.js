import axios from 'axios';

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api';

const api = axios.create({
    baseURL: apiBaseUrl,
});

export const registerPlayer = (name) => api.post('/register', { name });
export const getGameState = (playerId) => api.get(`/game-state/${playerId}`);
export const capturePokemon = (data) => api.post('/capture', data);
export const getLeaderboard = () => api.get('/leaderboard');

export default api;
