const config = {
  storage: {
    type: 'memory',
    maxElevators: 10,
    maxFloors: 10
  },

  elevator: {
    count: 3,
    minFloor: 1,
    maxFloor: 10,
    moveSpeed: 1000,
    doorOpenTime: 3000,
    doorCloseTime: 1000,
    autoCloseTimeout: 10000
  },

  socket: {
    cors: {
      origin: "http://localhost:3000",
      methods: ["GET", "POST"]
    }
  },

  server: {
    port: process.env.PORT || 5000,
    host: process.env.HOST || 'localhost'
  }
};

module.exports = config; 