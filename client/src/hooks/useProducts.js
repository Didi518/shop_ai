import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import {
  fetchAllProducts as fetchAllProductsThunk,
  fetchProductDetails as fetchProductDetailsThunk,
  postReview as postReviewThunk,
  deleteReview as deleteReviewThunk,
  fetchProductWithAI as fetchProductWithAIThunk,
} from '../store/slices/productSlice'

export const useProducts = () => {
  const dispatch = useDispatch()
  const state = useSelector((s) => s.products)

  const fetchAllProducts = useCallback(
    (filters) => dispatch(fetchAllProductsThunk(filters)),
    [dispatch],
  )

  const fetchProductDetails = useCallback(
    (id) => dispatch(fetchProductDetailsThunk(id)),
    [dispatch],
  )

  const postReview = useCallback(
    (data) => dispatch(postReviewThunk(data)),
    [dispatch],
  )

  const deleteReview = useCallback(
    (productId) => dispatch(deleteReviewThunk(productId)),
    [dispatch],
  )

  const fetchProductWithAI = useCallback(
    (userPrompt) => dispatch(fetchProductWithAIThunk(userPrompt)),
    [dispatch],
  )

  return {
    ...state,
    fetchAllProducts,
    fetchProductDetails,
    postReview,
    deleteReview,
    fetchProductWithAI,
  }
}
