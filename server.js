const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const http = require('http');
const socketIo = require('socket.io');
require('dotenv').config();

const config = require('./src/config/database');
const elevatorRoutes = require('./src/routes/elevatorRoutes');
const { errorHandler, notFoundHandler } = require('./src/middleware/errorHandler');
const { setSocketIO, handleSocketEvents } = require('./src/controllers/elevatorController');

const app = express();
const server = http.createServer(app);

const io = socketIo(server, {
  cors: config.socket.cors
});

setSocketIO(io);

app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());

app.use('/api/elevator', elevatorRoutes);

io.on('connection', handleSocketEvents);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = config.server.port;
const HOST = config.server.host;

server.listen(PORT, () => {
  console.log(`Elevator system server running on ${HOST}:${PORT}`);
  console.log(`API available at http://${HOST}:${PORT}/api`);
  console.log(`Socket.IO server ready for real-time communication`);
  console.log(`Managing ${config.elevator.count} elevators across ${config.elevator.minFloor}-${config.elevator.maxFloor} floors`);
}); 