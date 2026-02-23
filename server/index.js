require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // In production, replace with specific client URL
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3000;

const gameRoutes = require('./routes/gameRoutes');
app.use((req, res, next) => {
  req.app.set('io', io);
  next();
});

app.use('/api', gameRoutes);

// Database check
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

app.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.send('Database connected');
  } catch (e) {
    res.status(500).send('Database connection failed');
  }
});

// Socket.io connection
io.on('connection', (socket) => {
  console.log('A user connected:', socket.id);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
