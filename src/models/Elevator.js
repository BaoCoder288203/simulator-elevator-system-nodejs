class ElevatorComponent {
  constructor(id) {
    if (this.constructor === ElevatorComponent) {
      throw new Error('Cannot instantiate abstract class');
    }
    this.id = id;
  }

  getStatus() {
    throw new Error('getStatus method must be implemented');
  }

  reset() {
    throw new Error('reset method must be implemented');
  }
}

class Elevator extends ElevatorComponent {
  #state;

  constructor(id) {
    super(id);
    this.#state = {
      currentFloor: 1,
      targetFloor: null,
      direction: 'idle',
      isMoving: false,
      doorStatus: 'closed',
      requests: [],
      lastActivity: Date.now()
    };
  }

  get currentFloor() { return this.#state.currentFloor; }
  get targetFloor() { return this.#state.targetFloor; }
  get direction() { return this.#state.direction; }
  get isMoving() { return this.#state.isMoving; }
  get doorStatus() { return this.#state.doorStatus; }
  get requests() { return [...this.#state.requests]; }
  get lastActivity() { return this.#state.lastActivity; }

  set currentFloor(floor) {
    if (floor >= 1 && floor <= 10) {
      this.#state.currentFloor = floor;
      this.#state.lastActivity = Date.now();
    }
  }

  set targetFloor(floor) {
    if (floor === null || (floor >= 1 && floor <= 10)) {
      this.#state.targetFloor = floor;
    }
  }

  set direction(dir) {
    if (['up', 'down', 'idle'].includes(dir)) {
      this.#state.direction = dir;
    }
  }

  set isMoving(moving) {
    this.#state.isMoving = Boolean(moving);
    this.#state.lastActivity = Date.now();
  }

  set doorStatus(status) {
    if (['open', 'closed', 'opening', 'closing'].includes(status)) {
      this.#state.doorStatus = status;
    }
  }

  set lastActivity(timestamp) {
    this.#state.lastActivity = timestamp;
  }

  set requests(newRequests) {
    this.#state.requests = [...newRequests];
  }

  addRequest(request) {
    this.#state.requests.push(request);
    this.#state.lastActivity = Date.now();
  }

  removeRequest(floor) {
    this.#state.requests = this.#state.requests.filter(req => req.floor !== floor);
  }

  clearRequests() {
    this.#state.requests = [];
  }

  getStatus() {
    return {
      id: this.id,
      currentFloor: this.currentFloor,
      targetFloor: this.targetFloor,
      direction: this.direction,
      isMoving: this.isMoving,
      doorStatus: this.doorStatus,
      requests: this.requests,
      lastActivity: this.lastActivity
    };
  }

  reset() {
    this.#state = {
      currentFloor: 1,
      targetFloor: null,
      direction: 'idle',
      isMoving: false,
      doorStatus: 'closed',
      requests: [],
      lastActivity: Date.now()
    };
  }
}

module.exports = { Elevator, ElevatorComponent }; 