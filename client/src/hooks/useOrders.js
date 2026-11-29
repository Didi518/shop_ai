import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import {
  fetchMyOrders as fetchMyOrdersThunk,
  placeOrder as placeOrderThunk,
  toggleOrderStep as toggleOrderStepAction,
} from '../store/slices/orderSlice'

export const useOrders = () => {
  const dispatch = useDispatch()
  const state = useSelector((s) => s.order)

  const fetchMyOrders = useCallback(
    () => dispatch(fetchMyOrdersThunk()),
    [dispatch],
  )

  const placeOrder = useCallback(
    (data) => dispatch(placeOrderThunk(data)),
    [dispatch],
  )

  const toggleOrderStep = useCallback(
    () => dispatch(toggleOrderStepAction()),
    [dispatch],
  )

  return {
    ...state,
    fetchMyOrders,
    placeOrder,
    toggleOrderStep,
  }
}
