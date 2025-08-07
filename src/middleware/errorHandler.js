const errorHandler = (err, req, res, next) => {
  console.error('Error:', err.stack);
  
  const error = {
    message: err.message || 'Something went wrong!',
    status: err.status || 500
  };

  if (err.name === 'ValidationError') {
    error.status = 400;
    error.message = 'Validation error';
  }

  if (err.name === 'CastError') {
    error.status = 400;
    error.message = 'Invalid ID format';
  }

  res.status(error.status).json({ 
    error: error.message,
    timestamp: new Date().toISOString()
  });
};

const notFoundHandler = (req, res) => {
  res.status(404).json({ 
    error: 'Route not found',
    path: req.path,
    method: req.method,
    timestamp: new Date().toISOString()
  });
};

module.exports = {
  errorHandler,
  notFoundHandler
}; 