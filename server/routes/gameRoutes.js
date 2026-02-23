const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');

router.post('/register', gameController.registerPlayer);
router.get('/game-state/:playerId', gameController.getGameState);
router.post('/capture', gameController.capturePokemon);
router.get('/leaderboard', gameController.getLeaderboard);

module.exports = router;
