import express from 'express'

import {
  dashboardStats,
  deleteUser,
  getAllUsers,
} from '../controllers/adminController.js'
import {
  authorizedRoles,
  isAuthenticated,
} from '../middlewares/authMiddleware.js'

const router = express.Router()

router.get(
  '/get-all-users',
  isAuthenticated,
  authorizedRoles('Admin'),
  getAllUsers,
)
router.get(
  '/fetch/dashboard-stats',
  isAuthenticated,
  authorizedRoles('Admin'),
  dashboardStats,
)

router.delete(
  '/delete-user/:id',
  isAuthenticated,
  authorizedRoles('Admin'),
  deleteUser,
)

export default router
