const express = require('express');
const router = express.Router();
const {
  getSystemStatus,
  getElevatorStatus,
  addFloorRequest,
  resetAllElevators,
  resetElevator
} = require('../controllers/elevatorController');

router.get('/status', getSystemStatus);
router.get('/:id/status', getElevatorStatus);
router.post('/request', addFloorRequest);
router.post('/reset', resetAllElevators);
router.post('/:id/reset', resetElevator);

module.exports = router; 