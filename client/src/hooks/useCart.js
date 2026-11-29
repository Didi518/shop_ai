import { useDispatch, useSelector } from 'react-redux'

import {
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart,
} from '../store/slices/cartSlice'

export const useCart = () => {
  const dispatch = useDispatch()
  const { cart } = useSelector((state) => state.cart)

  return {
    cart,

    addToCart: (product, quantity) =>
      dispatch(addToCart({ product, quantity })),

    removeFromCart: (productId) => dispatch(removeFromCart(productId)),

    updateCartQuantity: (productId, quantity) =>
      dispatch(updateCartQuantity({ id: productId, quantity })),

    clearCart: () => dispatch(clearCart()),
  }
}
