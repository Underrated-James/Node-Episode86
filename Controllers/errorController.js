module.exports = (err, req, res, next) => {
  console.error('Global Error Handler:', err);

  res.status(err.statusCode || 500).json({
    status: err.status || 'error', // "fail" or "error" (string)
    message: err.message || 'Internal Server Error'
  });
};