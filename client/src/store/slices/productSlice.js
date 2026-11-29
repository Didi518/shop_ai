import axios from 'axios'
import { toast } from 'react-toastify'
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

import { axiosInstance } from '../../lib/axios'

const getErrorMessage = (error) =>
  error.response?.data?.message || 'Une erreur est survenue, merci de réessayer'

export const fetchAllProducts = createAsyncThunk(
  'products/fetchAll',
  async (filters = {}, thunkAPI) => {
    try {
      const { price, ...rest } = filters

      const params = { ...rest }

      if (Array.isArray(price)) {
        params.price = `${price[0]}-${price[1]}`
      } else if (typeof price === 'string') {
        params.price = price
      }

      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== '' && v != null),
      )

      const res = await axiosInstance.get('/products', {
        params: cleanParams,
        signal: thunkAPI.signal,
      })

      return res.data
    } catch (error) {
      if (axios.isCancel(error)) {
        return thunkAPI.rejectWithValue(null)
      }

      const message = getErrorMessage(error)
      toast.error(message)

      return thunkAPI.rejectWithValue(message)
    }
  },
)

export const fetchProductDetails = createAsyncThunk(
  'products/singleProduct',
  async (id, thunkAPI) => {
    try {
      const res = await axiosInstance.get(`/products/single-product/${id}`, {
        signal: thunkAPI.signal,
      })

      return res.data.product
    } catch (error) {
      if (axios.isCancel(error)) {
        return thunkAPI.rejectWithValue(null)
      }

      const message = getErrorMessage(error)
      toast.error(message)

      return thunkAPI.rejectWithValue(message)
    }
  },
)

export const postReview = createAsyncThunk(
  'products/post-new/review',
  async ({ productId, review }, thunkAPI) => {
    try {
      const res = await axiosInstance.put(
        `/products/post-new/review/${productId}`,
        review,
        {
          signal: thunkAPI.signal,
        },
      )

      toast.success(res.data.message)

      return res.data
    } catch (error) {
      if (axios.isCancel(error)) {
        return thunkAPI.rejectWithValue(null)
      }

      const message = getErrorMessage(error)
      toast.error(message)

      return thunkAPI.rejectWithValue(message)
    }
  },
)

export const deleteReview = createAsyncThunk(
  'products/delete/review',
  async (productId, thunkAPI) => {
    try {
      const res = await axiosInstance.delete(
        `/products/delete/review/${productId}`,
        {
          signal: thunkAPI.signal,
        },
      )

      toast.success(res.data.message)

      return res.data
    } catch (error) {
      if (axios.isCancel(error)) {
        return thunkAPI.rejectWithValue(null)
      }

      const message = getErrorMessage(error)
      toast.error(message)

      return thunkAPI.rejectWithValue(message)
    }
  },
)

export const fetchProductWithAI = createAsyncThunk(
  'products/ai-search',
  async (userPrompt, thunkAPI) => {
    try {
      const res = await axiosInstance.post(
        '/products/ai-search',
        { userPrompt },
        {
          signal: thunkAPI.signal,
        },
      )

      return res.data
    } catch (error) {
      if (axios.isCancel(error)) {
        return thunkAPI.rejectWithValue(null)
      }

      const message = getErrorMessage(error)
      toast.error(message)

      return thunkAPI.rejectWithValue(message)
    }
  },
)

const productSlice = createSlice({
  name: 'products',

  initialState: {
    products: [],
    pagination: null,
    newProducts: [],
    totalProducts: 0,
    productReviews: [],
    topRatedProducts: [],
    productDetails: null,

    aiSearching: false,
    isPostingReview: false,
    isDeletingReview: false,
    isFetchingProducts: false,
    isFetchingProductDetails: false,

    error: null,
  },

  extraReducers: (builder) => {
    builder
      .addCase(fetchAllProducts.pending, (state) => {
        state.isFetchingProducts = true
        state.error = null
      })
      .addCase(fetchAllProducts.fulfilled, (state, action) => {
        const { products, pagination, newProducts, topRatedProducts } =
          action.payload

        state.isFetchingProducts = false
        state.products = products
        state.pagination = pagination
        state.totalProducts = pagination.totalItems
        state.newProducts = newProducts
        state.topRatedProducts = topRatedProducts
      })

      .addCase(fetchAllProducts.rejected, (state, action) => {
        state.isFetchingProducts = false

        if (action.payload !== null) {
          state.error = action.payload
        }
      })

      .addCase(fetchProductDetails.pending, (state) => {
        state.isFetchingProductDetails = true
        state.error = null
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.isFetchingProductDetails = false
        state.productDetails = action.payload
        state.productReviews = action.payload.reviews
      })
      .addCase(fetchProductDetails.rejected, (state, action) => {
        state.isFetchingProductDetails = false

        if (action.payload !== null) {
          state.error = action.payload
        }
      })

      .addCase(postReview.pending, (state) => {
        state.isPostingReview = true
        state.error = null
      })
      .addCase(postReview.fulfilled, (state, action) => {
        state.isPostingReview = false

        const review = action.payload.review

        const index = state.productReviews.findIndex(
          (item) => item.id === review.id,
        )

        if (index !== -1) {
          state.productReviews[index] = review
        } else {
          state.productReviews.push(review)
        }

        state.productDetails = action.payload.updatedProduct
      })
      .addCase(postReview.rejected, (state, action) => {
        state.isPostingReview = false

        if (action.payload !== null) {
          state.error = action.payload
        }
      })

      .addCase(deleteReview.fulfilled, (state, action) => {
        const deletedReview = action.payload.review

        state.productReviews = state.productReviews.filter(
          (review) => review.id !== deletedReview.id,
        )

        state.productDetails = action.payload.product
      })
      .addCase(deleteReview.rejected, (state, action) => {
        if (action.payload !== null) {
          state.error = action.payload
        }
      })

      .addCase(fetchProductWithAI.pending, (state) => {
        state.aiSearching = true
        state.error = null
      })
      .addCase(fetchProductWithAI.fulfilled, (state, action) => {
        state.aiSearching = false
        state.products = action.payload.products
        state.totalProducts = action.payload.products.length
      })
      .addCase(fetchProductWithAI.rejected, (state, action) => {
        state.aiSearching = false

        if (action.payload !== null) {
          state.error = action.payload
        }
      })
  },
})

export default productSlice.reducer
