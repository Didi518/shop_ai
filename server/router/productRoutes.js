import express from 'express'

import {
  authorizedRoles,
  isAuthenticated,
} from '../middlewares/authMiddleware.js'
import {
  createProduct,
  deleteProduct,
  deleteReview,
  fetchAIFilteredProducts,
  fetchAllProducts,
  fetchSingleProduct,
  postProductReview,
  updateProduct,
} from '../controllers/productController.js'

const router = express.Router()

router.post(
  '/admin/create',
  isAuthenticated,
  authorizedRoles('Admin'),
  createProduct,
)
router.post('/ai-search', isAuthenticated, fetchAIFilteredProducts)

router.get('/', fetchAllProducts)
router.get('/single-product/:productId', fetchSingleProduct)

router.put('/post-new/review/:productId', isAuthenticated, postProductReview)
router.put(
  '/admin/update/:productId',
  isAuthenticated,
  authorizedRoles('Admin'),
  updateProduct,
)

router.delete('/delete/review/:productId', isAuthenticated, deleteReview)
router.delete(
  '/admin/delete/:productId',
  isAuthenticated,
  authorizedRoles('Admin'),
  deleteProduct,
)

export default router
