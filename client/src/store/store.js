import { configureStore } from '@reduxjs/toolkit'

import authReducer from './slices/authSlice'
import cartReducer from './slices/cartSlice'
import popupReducer from './slices/popupSlice'
import orderReducer from './slices/orderSlice'
import productReducer from './slices/productSlice'

export const store = configureStore({
  reducer: {
    auth: authReducer,
    popup: popupReducer,
    cart: cartReducer,
    products: productReducer,
    order: orderReducer,
  },
})
