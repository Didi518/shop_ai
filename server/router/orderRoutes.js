import express from 'express'

import {
  deleteOrder,
  fetchAllOrders,
  fetchMyOrders,
  fetchSingleOrder,
  placeNewOrder,
  updateOrderStatus,
} from '../controllers/orderController.js'
import {
  authorizedRoles,
  isAuthenticated,
} from '../middlewares/authMiddleware.js'

const router = express.Router()

router.post('/new', isAuthenticated, placeNewOrder)

router.get('/me', isAuthenticated, fetchMyOrders)
router.get('/:orderId', isAuthenticated, fetchSingleOrder)
router.get(
  '/admin/get-all',
  isAuthenticated,
  authorizedRoles('Admin'),
  fetchAllOrders,
)

router.put(
  '/admin/update/:orderId',
  isAuthenticated,
  authorizedRoles('Admin'),
  updateOrderStatus,
)

router.delete(
  '/admin/delete/:orderId',
  isAuthenticated,
  authorizedRoles('Admin'),
  deleteOrder,
)

export default router
