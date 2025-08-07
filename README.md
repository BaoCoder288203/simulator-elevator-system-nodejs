# Elevator System Backend

A Node.js backend for the elevator system simulation.

## Features

- Real-time elevator control
- Socket.IO for real-time communication
- RESTful API endpoints
- Elevator state management
- Request queuing system

## Installation

```bash
npm install
```

## Running the server

```bash
# Development mode
npm run dev

# Production mode
npm start
```

## API Endpoints

### GET /api/elevator/status
Get current elevator state

### POST /api/elevator/request
Add a floor request
```json
{
  "floor": 5,
  "direction": "up"
}
```

### POST /api/elevator/reset
Reset elevator to ground floor

## Socket.IO Events

### Client to Server
- `requestFloor`: Request elevator to specific floor

### Server to Client
- `elevatorState`: Current elevator state
- `elevatorPosition`: Real-time position updates
- `elevatorArrived`: Elevator arrived at floor
- `doorStatus`: Door status updates
- `elevatorReset`: Elevator reset event

## Environment Variables

Create a `.env` file:
```
PORT=5000
NODE_ENV=development
``` 