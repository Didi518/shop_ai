import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import {
  toggleAuthPopup as toggleAuthPopupAction,
  toggleSidebar as toggleSidebarAction,
  toggleSearchBar as toggleSearchBarAction,
  toggleCart as toggleCartAction,
  toggleAIModal as toggleAIModalAction,
  openAuthPopup as openAuthPopupAction,
  closeAuthPopup as closeAuthPopupAction,
} from '../store/slices/popupSlice'

export const usePopup = () => {
  const dispatch = useDispatch()
  const {
    isAuthPopupOpen,
    isSidebarOpen,
    isSearchBarOpen,
    isCartOpen,
    isAIPopupOpen,
  } = useSelector((state) => state.popup)

  const toggleAuthPopup = useCallback(
    () => dispatch(toggleAuthPopupAction()),
    [dispatch],
  )
  const toggleSidebar = useCallback(
    () => dispatch(toggleSidebarAction()),
    [dispatch],
  )
  const toggleSearchBar = useCallback(
    () => dispatch(toggleSearchBarAction()),
    [dispatch],
  )
  const toggleCart = useCallback(() => dispatch(toggleCartAction()), [dispatch])
  const toggleAIModal = useCallback(
    () => dispatch(toggleAIModalAction()),
    [dispatch],
  )

  const openAuthPopup = useCallback(
    () => dispatch(openAuthPopupAction()),
    [dispatch],
  )
  const closeAuthPopup = useCallback(
    () => dispatch(closeAuthPopupAction()),
    [dispatch],
  )

  return {
    isAuthPopupOpen,
    isSidebarOpen,
    isSearchBarOpen,
    isCartOpen,
    isAIPopupOpen,

    toggleAuthPopup,
    toggleSidebar,
    toggleSearchBar,
    toggleCart,
    toggleAIModal,
    openAuthPopup,
    closeAuthPopup,
  }
}
