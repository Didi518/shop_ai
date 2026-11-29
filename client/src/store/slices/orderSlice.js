import { toast } from 'react-toastify'
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'

import { axiosInstance } from '../../lib/axios'

const getErrorMessage = (error) =>
  error.response?.data?.message || 'Une erreur est survenue, merci de réessayer'

export const fetchMyOrders = createAsyncThunk(
  'orders/me',
  async (_, thunkAPI) => {
    try {
      const res = await axiosInstance.get('/orders/me')
      return res.data.orders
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

export const placeOrder = createAsyncThunk(
  'orders/new',
  async (data, thunkAPI) => {
    try {
      const res = await axiosInstance.post('/orders/new', data)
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

const orderSlice = createSlice({
  name: 'order',
  initialState: {
    myOrders: [],
    fetchingOrders: false,
    placingOrder: false,
    finalPrice: null,
    orderStep: 1,
    paymentIntent: '',
  },
  reducers: {
    toggleOrderStep(state) {
      state.orderStep = 1
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyOrders.pending, (state) => {
        state.fetchingOrders = true
      })
      .addCase(fetchMyOrders.fulfilled, (state, action) => {
        state.fetchingOrders = false
        state.myOrders = action.payload
      })
      .addCase(fetchMyOrders.rejected, (state) => {
        state.fetchingOrders = false
      })
      .addCase(placeOrder.pending, (state) => {
        state.placingOrder = true
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.placingOrder = false
        state.finalPrice = action.payload.total_price
        state.paymentIntent = action.payload.paymentIntent
        state.orderStep = 2
      })
      .addCase(placeOrder.rejected, (state) => {
        state.placingOrder = false
      })
  },
})

export default orderSlice.reducer
export const { toggleOrderStep } = orderSlice.actions
