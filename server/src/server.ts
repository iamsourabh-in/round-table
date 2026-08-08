import http from 'http';
import { Server } from 'socket.io';
import app from './app';
import { registerSocketHandlers } from './sockets/roundtable.gateway';

const PORT = process.env.PORT || 4000;
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || 'http://localhost:4200',
    methods: ['GET', 'POST']
  }
});

registerSocketHandlers(io);

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(` Round-Table Server running on http://localhost:${PORT}`);
  console.log(` WebSocket Gateway listening on ws://localhost:${PORT}`);
  console.log(`====================================================`);
});
