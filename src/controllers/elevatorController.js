const ElevatorDispatcher = require('../services/ElevatorDispatcher');

const elevatorDispatcher = new ElevatorDispatcher();

const setSocketIO = (io) => {
  elevatorDispatcher.setSocketIO(io);
};

const getSystemStatus = (req, res) => {
  try {
    const systemState = elevatorDispatcher.getSystemState();
    res.json(systemState);
  } catch (error) {
    console.error('Error getting system status:', error);
    res.status(500).json({ error: 'Failed to get system status' });
  }
};

const getElevatorStatus = (req, res) => {
  try {
    const elevatorId = parseInt(req.params.id);
    const elevator = elevatorDispatcher.elevators.find(e => e.id === elevatorId);
    
    if (!elevator) {
      return res.status(404).json({ error: 'Elevator not found' });
    }
    
    res.json(elevator.getStatus());
  } catch (error) {
    console.error('Error getting elevator status:', error);
    res.status(500).json({ error: 'Failed to get elevator status' });
  }
};

const addFloorRequest = (req, res) => {
  try {
    const { floor, direction } = req.body;
    
    if (!floor || floor < 1 || floor > 10) {
      return res.status(400).json({ 
        error: 'Invalid floor number. Must be between 1 and 10.' 
      });
    }

    elevatorDispatcher.addRequest(floor, direction);
    res.json({ 
      message: 'Request added successfully', 
      systemState: elevatorDispatcher.getSystemState() 
    });
  } catch (error) {
    console.error('Error adding floor request:', error);
    res.status(500).json({ error: 'Failed to add floor request' });
  }
};

const resetAllElevators = (req, res) => {
  try {
    elevatorDispatcher.resetAllElevators();
    res.json({ 
      message: 'All elevators reset successfully', 
      systemState: elevatorDispatcher.getSystemState() 
    });
  } catch (error) {
    console.error('Error resetting all elevators:', error);
    res.status(500).json({ error: 'Failed to reset elevators' });
  }
};

const resetElevator = (req, res) => {
  try {
    const elevatorId = parseInt(req.params.id);
    elevatorDispatcher.resetElevator(elevatorId);
    res.json({ 
      message: `Elevator ${elevatorId} reset successfully`, 
      systemState: elevatorDispatcher.getSystemState() 
    });
  } catch (error) {
    console.error('Error resetting elevator:', error);
    res.status(500).json({ error: 'Failed to reset elevator' });
  }
};

const handleSocketEvents = (socket) => {
  console.log('Client connected:', socket.id);

  socket.emit('systemState', elevatorDispatcher.getSystemState());

  socket.on('requestFloor', (data) => {
    const { floor, direction } = data;
    elevatorDispatcher.addRequest(floor, direction);
  });

  socket.on('resetSystem', () => {
    elevatorDispatcher.resetAllElevators();
  });

  socket.on('resetElevator', (data) => {
    const { elevatorId } = data;
    elevatorDispatcher.resetElevator(elevatorId);
  });

  socket.on('doorControl', (data) => {
    const { elevatorId, action } = data;
    elevatorDispatcher.controlElevatorDoor(elevatorId, action);
  });

  socket.on('destinationRequest', (data) => {
    const { elevatorId, floor } = data;
    elevatorDispatcher.addDestinationRequest(elevatorId, floor);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
};

module.exports = {
  setSocketIO,
  getSystemStatus,
  getElevatorStatus,
  addFloorRequest,
  resetAllElevators,
  resetElevator,
  handleSocketEvents,
  elevatorDispatcher
}; 