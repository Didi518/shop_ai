import jwt from 'jsonwebtoken'

import database from '../database/db.js'

import ErrorHandler from './errorMiddleware.js'
import { catchAsyncErrors } from './catchAsyncError.js'

export const isAuthenticated = catchAsyncErrors(async (req, _res, next) => {
  const { token } = req.cookies
  if (!token) {
    return next(
      new ErrorHandler(
        'Veuillez vous connecter pour accéder à cette ressource',
        401,
      ),
    )
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY)

  const user = await database.query(
    'SELECT id, name, email, password, role, avatar, created_at FROM users WHERE id = $1 LIMIT 1',
    [decoded.id],
  )
  if (user.rows.length === 0) {
    return next(new ErrorHandler('Utilisateur introuvable', 404))
  }

  req.user = user.rows[0]
  next()
})

export const authorizedRoles = (...roles) => {
  return (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorHandler(
          `Rôle (${req.user.role}) non autorisé à accéder à cette ressource`,
          403,
        ),
      )
    }

    next()
  }
}
