import express from 'express'

import { isAuthenticated } from '../middlewares/authMiddleware.js'
import {
  forgotPassword,
  getUser,
  login,
  logout,
  register,
  resetPassword,
  updatePassword,
  updateProfile,
} from '../controllers/authController.js'

const router = express.Router()

router.post('/register', register)
router.post('/login', login)
router.post('/password/forgot', forgotPassword)

router.put('/password/reset/:token', resetPassword)
router.put('/password/update', isAuthenticated, updatePassword)
router.put('/profile/update', isAuthenticated, updateProfile)

router.get('/logout', isAuthenticated, logout)
router.get('/me', isAuthenticated, getUser)

export default router
