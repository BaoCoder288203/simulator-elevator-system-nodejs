const { Elevator } = require('../models/Elevator');

class ElevatorDispatcher {
  constructor(elevatorCount = 3) {
    this.elevators = [];
    for (let i = 0; i < elevatorCount; i++) {
      this.elevators.push(new Elevator(i + 1));
    }
    this.io = null;
  }

  setSocketIO(io) {
    this.io = io;
  }

  findBestElevator(requestFloor, requestDirection = null) {
    let bestElevator = null;
    let bestScore = Infinity;

    for (const elevator of this.elevators) {
      const score = this.calculateElevatorScore(elevator, requestFloor, requestDirection);
      if (score < bestScore) {
        bestScore = score;
        bestElevator = elevator;
      }
    }

    return bestElevator;
  }

  calculateElevatorScore(elevator, requestFloor, requestDirection) {
    let score = 0;
    const distance = Math.abs(elevator.currentFloor - requestFloor);
    
    score += distance;

    if (elevator.isMoving) {
      if ((requestFloor > elevator.currentFloor && elevator.direction === 'down') ||
          (requestFloor < elevator.currentFloor && elevator.direction === 'up')) {
        score += 20;
      }
    }

    if (elevator.direction === 'idle') {
      score -= 5;
    }

    score += elevator.requests.length * 2;

    if (requestDirection && elevator.direction === requestDirection) {
      score -= 3;
    }

    return score;
  }

  addRequest(floor, direction = null) {
    const bestElevator = this.findBestElevator(floor, direction);
    
    if (bestElevator && !bestElevator.requests.find(req => req.floor === floor && req.direction === direction)) {
      bestElevator.addRequest({ 
        floor, 
        direction, 
        timestamp: Date.now(),
        elevatorId: bestElevator.id
      });
      
      console.log(`Request assigned to Elevator ${bestElevator.id}: Floor ${floor} ${direction || ''}`);
      
      this.processElevatorRequests(bestElevator);
      
      this.emitSystemState();
    }
  }

  processElevatorRequests(elevator) {
    if (elevator.isMoving || elevator.requests.length === 0) return;

    const nextFloor = this.getNextFloorForElevator(elevator);
    if (nextFloor !== null) {
      this.moveElevatorToFloor(elevator, nextFloor);
    }
  }

  getNextFloorForElevator(elevator) {
    if (elevator.requests.length === 0) return null;

    const currentFloor = elevator.currentFloor;
    const direction = elevator.direction;

    const upRequests = elevator.requests
      .filter(req => req.floor > currentFloor)
      .sort((a, b) => a.floor - b.floor);
    
    const downRequests = elevator.requests
      .filter(req => req.floor < currentFloor)
      .sort((a, b) => b.floor - a.floor);

    const currentFloorRequests = elevator.requests.filter(req => req.floor === currentFloor);

    if (currentFloorRequests.length > 0) {
      return currentFloor;
    }

    const shouldChangeDirection = this.shouldChangeDirection(elevator);
    
    if (shouldChangeDirection) {
      if (direction === 'up' && downRequests.length > 0) {
        return downRequests[0].floor;
      } else if (direction === 'down' && upRequests.length > 0) {
        return upRequests[0].floor;
      }
    }

    if (direction === 'up' && upRequests.length > 0) {
      return upRequests[0].floor;
    } else if (direction === 'down' && downRequests.length > 0) {
      return downRequests[0].floor;
    } else if (direction === 'up' && downRequests.length > 0) {
      return downRequests[0].floor;
    } else if (direction === 'down' && upRequests.length > 0) {
      return upRequests[0].floor;
    } else if (direction === 'idle') {
      const allRequests = [...upRequests, ...downRequests];
      if (allRequests.length === 0) return null;
      
      allRequests.sort((a, b) => 
        Math.abs(a.floor - currentFloor) - Math.abs(b.floor - currentFloor)
      );
      return allRequests[0].floor;
    }

    return null;
  }

  shouldChangeDirection(elevator) {
    const currentFloor = elevator.currentFloor;
    const currentDirection = elevator.direction;
    
    if (currentDirection === 'idle') {
      return false;
    }
    
    const hasRequestsInCurrentDirection = elevator.requests.some(req => {
      if (currentDirection === 'up') {
        return req.floor > currentFloor;
      } else if (currentDirection === 'down') {
        return req.floor < currentFloor;
      }
      return false;
    });
    
    if (!hasRequestsInCurrentDirection) {
      const hasRequestsInOppositeDirection = elevator.requests.some(req => {
        if (currentDirection === 'up') {
          return req.floor < currentFloor;
        } else if (currentDirection === 'down') {
          return req.floor > currentFloor;
        }
        return false;
      });
      
      return hasRequestsInOppositeDirection;
    }
    
    return false;
  }

  moveElevatorToFloor(elevator, targetFloor) {
    if (elevator.isMoving) return;

    elevator.targetFloor = targetFloor;
    elevator.isMoving = true;
    elevator.direction = targetFloor > elevator.currentFloor ? 'up' : 'down';
    elevator.lastActivity = Date.now();

    console.log(`Elevator ${elevator.id} moving to floor ${targetFloor}`);

    const moveInterval = setInterval(() => {
      if (this.shouldElevatorStopAtCurrentFloor(elevator)) {
        clearInterval(moveInterval);
        this.elevatorArriveAtFloor(elevator);
        return;
      }

      if (elevator.direction === 'up') {
        elevator.currentFloor++;
      } else {
        elevator.currentFloor--;
      }

      if (this.io) {
        this.io.emit('elevatorPosition', {
          elevatorId: elevator.id,
          currentFloor: elevator.currentFloor,
          direction: elevator.direction,
          isMoving: elevator.isMoving
        });
      }

      this.emitSystemState();

      if (elevator.currentFloor === targetFloor || this.shouldElevatorStopAtCurrentFloor(elevator)) {
        clearInterval(moveInterval);
        this.elevatorArriveAtFloor(elevator);
      }
    }, 1000);
  }

  shouldElevatorStopAtCurrentFloor(elevator) {
    const currentFloor = elevator.currentFloor;
    const direction = elevator.direction;

    const requestsForCurrentFloor = elevator.requests.filter(req => req.floor === currentFloor);
    
    if (requestsForCurrentFloor.length === 0) {
      return false;
    }

    for (const request of requestsForCurrentFloor) {
      if (!request.direction) {
        return true;
      }
      
      if (request.direction === direction) {
        return true;
      }
    }

    const hasMoreInDirection = elevator.requests.some(req => 
      direction === 'up' ? req.floor > currentFloor : req.floor < currentFloor
    );
    
    if (!hasMoreInDirection && requestsForCurrentFloor.length > 0) {
      return true;
    }

    return false;
  }

  elevatorArriveAtFloor(elevator) {
    elevator.isMoving = false;
    const currentFloor = elevator.currentFloor;
    elevator.lastActivity = Date.now();
    
    const servedRequests = elevator.requests.filter(req => req.floor === currentFloor);
    elevator.removeRequest(currentFloor);
    
    console.log(`Elevator ${elevator.id} arrived at floor ${currentFloor}, served ${servedRequests.length} requests`);
    
    this.openElevatorDoors(elevator);
    
    if (this.io) {
      this.io.emit('elevatorArrived', {
        elevatorId: elevator.id,
        floor: currentFloor,
        servedRequests: servedRequests,
        elevator: elevator
      });
    }

    setTimeout(() => {
      if (elevator.requests.length > 0) {
        const nextFloor = this.getNextFloorForElevator(elevator);
        if (nextFloor !== null) {
          elevator.direction = nextFloor > currentFloor ? 'up' : 'down';
          
          setTimeout(() => {
            this.processElevatorRequests(elevator);
          }, 1000);
        } else {
          elevator.direction = 'idle';
        }
      } else {
        elevator.direction = 'idle';
      }
      
      this.emitSystemState();
    }, 3000);
  }

  openElevatorDoors(elevator) {
    elevator.doorStatus = 'opening';
    if (this.io) {
      this.io.emit('doorStatus', { 
        elevatorId: elevator.id,
        status: 'opening' 
      });
    }

    setTimeout(() => {
      elevator.doorStatus = 'open';
      if (this.io) {
        this.io.emit('doorStatus', { 
          elevatorId: elevator.id,
          status: 'open' 
        });
      }

      setTimeout(() => {
        this.closeElevatorDoors(elevator);
      }, 3000);
    }, 1000);
  }

  closeElevatorDoors(elevator) {
    elevator.doorStatus = 'closing';
    if (this.io) {
      this.io.emit('doorStatus', { 
        elevatorId: elevator.id,
        status: 'closing' 
      });
    }

    setTimeout(() => {
      elevator.doorStatus = 'closed';
      if (this.io) {
        this.io.emit('doorStatus', { 
          elevatorId: elevator.id,
          status: 'closed' 
        });
      }
      this.emitSystemState();
    }, 1000);
  }

  resetAllElevators() {
    for (const elevator of this.elevators) {
      elevator.reset();
    }
    this.emitSystemState();
  }

  resetElevator(elevatorId) {
    const elevator = this.elevators.find(e => e.id === elevatorId);
    if (elevator) {
      elevator.reset();
      this.emitSystemState();
    }
  }

  getSystemState() {
    return {
      elevators: this.elevators.map(e => e.getStatus()),
      totalRequests: this.elevators.reduce((total, elevator) => total + elevator.requests.length, 0),
      activeElevators: this.elevators.filter(e => e.isMoving).length,
      timestamp: Date.now()
    };
  }

  emitSystemState() {
    if (this.io) {
      this.io.emit('systemState', this.getSystemState());
    }
  }

  processAllRequests() {
    for (const elevator of this.elevators) {
      this.processElevatorRequests(elevator);
    }
  }

  controlElevatorDoor(elevatorId, action) {
    const elevator = this.elevators.find(e => e.id === elevatorId);
    if (!elevator) return;

    if (action === 'open' && !elevator.isMoving) {
      this.forceOpenDoors(elevator);
    } else if (action === 'close' && elevator.doorStatus === 'open') {
      this.forceCloseDoors(elevator);
    }
  }

  forceOpenDoors(elevator) {
    elevator.doorStatus = 'opening';
    if (this.io) {
      this.io.emit('doorStatus', { 
        elevatorId: elevator.id,
        status: 'opening' 
      });
    }

    setTimeout(() => {
      elevator.doorStatus = 'open';
      if (this.io) {
        this.io.emit('doorStatus', { 
          elevatorId: elevator.id,
          status: 'open' 
        });
      }
      
      setTimeout(() => {
        if (elevator.doorStatus === 'open') {
          this.closeElevatorDoors(elevator);
        }
      }, 10000);
      
      this.emitSystemState();
    }, 1000);
  }

  forceCloseDoors(elevator) {
    this.closeElevatorDoors(elevator);
  }

  addDestinationRequest(elevatorId, floor) {
    const elevator = this.elevators.find(e => e.id === elevatorId);
    if (!elevator) return;

    if (!elevator.requests.find(req => req.floor === floor)) {
      elevator.addRequest({ 
        floor, 
        direction: null,
        timestamp: Date.now(),
        elevatorId: elevator.id,
        type: 'destination'
      });
      
      console.log(`Destination request added to Elevator ${elevator.id}: Floor ${floor}`);
      
      this.processElevatorRequests(elevator);
      
      this.emitSystemState();
    }
  }
}

module.exports = ElevatorDispatcher; 