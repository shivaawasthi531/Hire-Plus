function notFound(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
    data: null
  });
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  const candidateStatus = error.statusCode || error.status
    || (error.name === 'MulterError' ? (error.code === 'LIMIT_FILE_SIZE' ? 413 : 400) : 0)
    || (error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500);
  const status = candidateStatus >= 400 && candidateStatus <= 599 ? candidateStatus : 500;
  if (status >= 500) {
    console.error(error);
  }

  return res.status(status).json({
    success: false,
    message: status >= 500 ? 'Internal server error' : error.message,
    data: null
  });
}

module.exports = { notFound, errorHandler };
