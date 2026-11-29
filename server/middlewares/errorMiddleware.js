class ErrorHandler extends Error {
  constructor(message, statusCode) {
    super(message)
    this.statusCode = statusCode
  }
}

export const errorMiddleware = (err, _req, res, _next) => {
  err.message = err.message || 'Erreur Interne du Serveur'
  err.statusCode = err.statusCode || 500

  if (err.code === 11000) {
    const message = `Champ dupliqué trouvé`
    err = new ErrorHandler(message, 400)
  }

  if (err.name === 'JsonWebTokenError') {
    const message = 'Token invalide, veuillez réessayer'
    err = new ErrorHandler(message, 400)
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expiré, veuillez réessayer'
    err = new ErrorHandler(message, 400)
  }

  const errorMessage = err.errors
    ? Object.values(err.errors)
        .map((error) => error.message)
        .join(' ')
    : err.message

  return res.status(err.statusCode).json({
    success: false,
    message: errorMessage,
  })
}

export default ErrorHandler
