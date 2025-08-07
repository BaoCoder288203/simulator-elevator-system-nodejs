# 🏢 Elevator System Backend

A real-time elevator system backend built with Node.js, Express, and Socket.IO, providing RESTful APIs and real-time communication for the elevator simulation system.

## 📋 Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Installation](#installation)
- [Running the Server](#running-the-server)
- [API Documentation](#api-documentation)
- [Socket.IO Events](#socketio-events)
- [System Components](#system-components)
- [Elevator Algorithm](#elevator-algorithm)
- [Configuration](#configuration)
- [File Structure](#file-structure)
- [Development](#development)
- [Troubleshooting](#troubleshooting)

## 🎯 Overview

This backend provides the core logic for a multi-elevator system with intelligent request dispatching, real-time communication via Socket.IO, and RESTful APIs. The system manages 3 elevators across 10 floors with sophisticated algorithms for optimal elevator assignment and movement.

## ✨ Features

- **Real-time Communication**: Socket.IO for instant client-server updates
- **Intelligent Dispatching**: Smart algorithm for elevator assignment
- **RESTful APIs**: Complete CRUD operations for elevator management
- **Multi-Elevator Support**: Manages 3 elevators simultaneously
- **Request Queue Management**: Efficient request handling and processing
- **Real-time Status Updates**: Live elevator positions and states
- **Error Handling**: Comprehensive error management and logging
- **CORS Support**: Cross-origin resource sharing enabled
- **Security**: Helmet.js for security headers
- **Logging**: Morgan for HTTP request logging

## 🏗️ Architecture

```
┌─────────────────┐    HTTP/Socket.IO    ┌─────────────────┐
│   React Frontend │ ◄──────────────────► │  Node.js Backend │
│                 │                      │                 │
│ • Call Buttons  │                      │ • Express Server │
│ • Inside Controls│                      │ • Socket.IO      │
│ • Status Display│                      │ • Elevator Logic │
└─────────────────┘                      └─────────────────┘
                                              │
                                              ▼
                                    ┌─────────────────┐
                                    │ ElevatorDispatcher│
                                    │                 │
                                    │ • Request Queue │
                                    │ • Movement Logic│
                                    │ • State Management│
                                    └─────────────────┘
                                              │
                                              ▼
                                    ┌─────────────────┐
                                    │   Elevator Model│
                                    │                 │
                                    │ • State Tracking│
                                    │ • Request Handling│
                                    │ • Status Reporting│
                                    └─────────────────┘
```

## 🚀 Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Setup
```bash
# Clone the repository
git clone <repository-url>
cd elevator-system-nodejs

# Install dependencies
npm install

# Create environment file (optional)
cp .env.example .env
```

## ▶️ Running the Server

### Development Mode
```bash
npm start
```

### Production Mode
```bash
npm run start:prod
```

### With Environment Variables
```bash
PORT=5000 HOST=localhost npm start
```

Server will start on `http://localhost:5000`

## 🧩 System Components

### Core Services

#### 1. **ElevatorDispatcher** (`src/services/ElevatorDispatcher.js`)
- **Purpose**: Main orchestrator for elevator system
- **Responsibilities**:
  - Manages 3 elevator instances
  - Implements intelligent request dispatching
  - Coordinates elevator movements
  - Handles real-time state management
  - Processes request queues

#### 2. **Elevator Model** (`src/models/Elevator.js`)
- **Purpose**: Individual elevator logic and state
- **Features**:
  - Encapsulated state management
  - Request handling and validation
  - Status reporting
  - Movement coordination
  - Door control logic

#### 3. **Socket.IO Controller** (`src/controllers/elevatorController.js`)
- **Purpose**: Real-time event handling
- **Capabilities**:
  - Socket.IO event processing
  - REST API endpoint handling
  - Request validation
  - Error management
  - System state broadcasting

### Supporting Components

#### 4. **API Routes** (`src/routes/elevatorRoutes.js`)
- **Purpose**: RESTful API endpoints
- **Endpoints**:
  - `GET /api/elevator/status` - System status
  - `GET /api/elevator/:id/status` - Individual elevator status
  - `POST /api/elevator/request` - Add floor request
  - `POST /api/elevator/reset` - Reset all elevators
  - `POST /api/elevator/:id/reset` - Reset specific elevator

#### 5. **Error Handler** (`src/middleware/errorHandler.js`)
- **Purpose**: Centralized error management
- **Features**:
  - Global error handling
  - Custom error responses
  - 404 route handling
  - Request validation errors

#### 6. **Configuration** (`src/config/database.js`)
- **Purpose**: System configuration management
- **Settings**:
  - Server configuration
  - Elevator system parameters
  - Socket.IO CORS settings
  - Environment variables

## 📡 API Documentation

### REST Endpoints

#### Get System Status
```http
GET /api/elevator/status
```
**Response:**
```json
{
  "elevators": [
    {
      "id": 1,
      "currentFloor": 3,
      "direction": "up",
      "isMoving": true,
      "doorStatus": "closed",
      "requests": [],
      "lastActivity": 1640995200000
    }
  ],
  "totalRequests": 0,
  "activeElevators": 1,
  "timestamp": 1640995200000
}
```

#### Get Elevator Status
```http
GET /api/elevator/:id/status
```
**Response:**
```json
{
  "id": 1,
  "currentFloor": 3,
  "direction": "up",
  "isMoving": true,
  "doorStatus": "closed",
  "requests": [],
  "lastActivity": 1640995200000
}
```

#### Add Floor Request
```http
POST /api/elevator/request
Content-Type: application/json

{
  "floor": 5,
  "direction": "up"
}
```
**Response:**
```json
{
  "message": "Request added successfully",
  "systemState": { ... }
}
```

#### Reset All Elevators
```http
POST /api/elevator/reset
```
**Response:**
```json
{
  "message": "All elevators reset successfully",
  "systemState": { ... }
}
```

#### Reset Specific Elevator
```http
POST /api/elevator/:id/reset
```
**Response:**
```json
{
  "message": "Elevator 1 reset successfully",
  "systemState": { ... }
}
```

## 💡 Socket.IO Events

### Client → Server Events

#### Request Floor
```javascript
socket.emit('requestFloor', { 
  floor: 5, 
  direction: 'up' 
});
```

#### Door Control
```javascript
socket.emit('doorControl', { 
  elevatorId: 1, 
  action: 'open' 
});
```

#### Destination Request
```javascript
socket.emit('destinationRequest', { 
  elevatorId: 1, 
  floor: 8 
});
```

#### Reset System
```javascript
socket.emit('resetSystem');
```

#### Reset Elevator
```javascript
socket.emit('resetElevator', { 
  elevatorId: 1 
});
```

### Server → Client Events

#### System State Update
```javascript
socket.on('systemState', (state) => {
  // Update UI with new system state
});
```

#### Elevator Position Update
```javascript
socket.on('elevatorPosition', (data) => {
  // data: { elevatorId, currentFloor, direction, isMoving }
});
```

#### Elevator Arrived
```javascript
socket.on('elevatorArrived', (data) => {
  // data: { elevatorId, floor, servedRequests, elevator }
});
```

#### Door Status Update
```javascript
socket.on('doorStatus', (data) => {
  // data: { elevatorId, status }
});
```

## 🧠 Elevator Algorithm

### Request Dispatching Algorithm

The system uses a sophisticated scoring algorithm to assign requests to the optimal elevator:

```javascript
calculateElevatorScore(elevator, requestFloor, requestDirection) {
  let score = 0;
  const distance = Math.abs(elevator.currentFloor - requestFloor);
  
  score += distance; // Base distance score
  
  // Penalty for opposite direction
  if (elevator.isMoving && elevator.direction !== requestDirection) {
    score += 20;
  }
  
  // Bonus for idle elevator
  if (elevator.direction === 'idle') {
    score -= 5;
  }
  
  // Penalty for existing requests
  score += elevator.requests.length * 2;
  
  // Bonus for matching direction
  if (requestDirection && elevator.direction === requestDirection) {
    score -= 3;
  }
  
  return score;
}
```

### Movement Logic

1. **Direction Priority**: Serve requests in current direction first
2. **Floor Order**: Visit floors in logical sequence (ascending/descending)
3. **Direction Change**: Change direction when no more requests in current direction
4. **Idle State**: Return to idle when no requests remain

### Request Processing Flow

```
New Request Received
    ↓
Find Best Elevator (Scoring Algorithm)
    ↓
Add Request to Elevator Queue
    ↓
Process Elevator Requests
    ↓
Calculate Next Floor
    ↓
Move Elevator (1 second per floor)
    ↓
Arrive at Floor
    ↓
Open Doors → Serve Requests → Close Doors
    ↓
Continue to Next Request
```

## ⚙️ Configuration

### Environment Variables
```bash
# Server Configuration
PORT=5000
HOST=localhost

# Elevator System
ELEVATOR_COUNT=3
MIN_FLOOR=1
MAX_FLOOR=10

# Socket.IO
SOCKET_CORS_ORIGIN=http://localhost:3000
```

### Configuration File (`src/config/database.js`)
```javascript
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
    moveSpeed: 1000,        // milliseconds per floor
    doorOpenTime: 3000,     // milliseconds
    doorCloseTime: 1000,    // milliseconds
    autoCloseTimeout: 10000 // milliseconds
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
```

## 📁 File Structure

```
elevator-system-nodejs/
├── src/
│   ├── config/
│   │   └── database.js              # System configuration
│   ├── controllers/
│   │   └── elevatorController.js     # Request handling & Socket.IO
│   ├── middleware/
│   │   └── errorHandler.js          # Error handling middleware
│   ├── models/
│   │   └── Elevator.js              # Elevator model & logic
│   ├── routes/
│   │   └── elevatorRoutes.js        # REST API routes
│   └── services/
│       └── ElevatorDispatcher.js    # Main dispatcher service
├── server.js                        # Server entry point
├── package.json                     # Dependencies & scripts
├── .env.example                     # Environment variables template
├── .gitignore                       # Git ignore rules
└── README.md                        # This file
```

## 🔧 Development

### Scripts
```bash
# Start development server
npm start

# Start with nodemon (auto-restart)
npm run dev

# Run tests
npm test

# Lint code
npm run lint

# Build for production
npm run build
```

### Adding New Features

#### 1. **New API Endpoint**
```javascript
// In src/routes/elevatorRoutes.js
router.get('/new-endpoint', newControllerFunction);

// In src/controllers/elevatorController.js
const newControllerFunction = (req, res) => {
  // Implementation
};
```

#### 2. **New Socket.IO Event**
```javascript
// In src/controllers/elevatorController.js
socket.on('newEvent', (data) => {
  // Handle new event
  socket.emit('responseEvent', responseData);
});
```

#### 3. **New Elevator Feature**
```javascript
// In src/models/Elevator.js
class Elevator {
  newMethod() {
    // New functionality
  }
}
```

## 🐛 Troubleshooting

### Common Issues

#### 1. **Port Already in Use**
```bash
# Error: EADDRINUSE
# Solution: Change port or kill existing process
lsof -ti:5000 | xargs kill -9
```

#### 2. **Socket.IO Connection Failed**
```bash
# Check CORS configuration
# Verify frontend URL in config
# Check firewall settings
```

#### 3. **Elevator Not Moving**
```bash
# Check server logs
# Verify request dispatching logic
# Check elevator state management
```

#### 4. **Memory Leaks**
```bash
# Monitor with Node.js inspector
node --inspect server.js
# Check for event listener leaks
```

### Debug Mode
```bash
# Enable debug logging
DEBUG=socket.io:* npm start

# Enable all debug
DEBUG=* npm start
```

### Performance Monitoring
```bash
# Monitor CPU and Memory
node --prof server.js

# Analyze with clinic.js
npx clinic doctor -- node server.js
```

## 🔒 Security

### Implemented Security Measures
- **Helmet.js**: Security headers
- **CORS**: Cross-origin protection
- **Input Validation**: Request sanitization
- **Error Handling**: No sensitive data exposure
- **Rate Limiting**: (Can be added with express-rate-limit)

### Recommended Additions
```bash
# Install security packages
npm install express-rate-limit helmet cors

# Add to server.js
const rateLimit = require('express-rate-limit');
const helmet = require('helmet');
const cors = require('cors');
```

## 📊 Monitoring

### Health Check Endpoint
```http
GET /health
```
**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "uptime": 3600,
  "memory": {
    "used": "50MB",
    "total": "100MB"
  }
}
```

### Metrics Collection
```javascript
// Add metrics collection
const metrics = {
  requests: 0,
  activeConnections: 0,
  elevatorMovements: 0
};
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Code Style
- Use ES6+ syntax
- Follow Node.js best practices
- Add JSDoc comments for functions
- Write unit tests for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Express.js team for the web framework
- Socket.IO team for real-time communication
- Node.js community for excellent documentation

---

**Happy Elevating! 🏢⬆️⬇️** 