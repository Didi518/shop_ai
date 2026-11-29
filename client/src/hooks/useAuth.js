import { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'

import {
  register as registerThunk,
  login as loginThunk,
  getUser as getUserThunk,
  logout as logoutThunk,
  forgotPassword as forgotPasswordThunk,
  resetPassword as resetPasswordThunk,
  updatePassword as updatePasswordThunk,
  updateProfile as updateProfileThunk,
} from '../store/slices/authSlice'

export const useAuth = () => {
  const dispatch = useDispatch()
  const {
    authUser,
    isSigningUp,
    isLoggingIn,
    isUpdatingProfile,
    isUpdatingPassword,
    isResettingPassword,
    isRequestingForToken,
    isCheckingAuth,
  } = useSelector((state) => state.auth)

  const register = useCallback(
    (data) => dispatch(registerThunk(data)),
    [dispatch],
  )
  const login = useCallback((data) => dispatch(loginThunk(data)), [dispatch])
  const logout = useCallback(() => dispatch(logoutThunk()), [dispatch])
  const getUser = useCallback(() => dispatch(getUserThunk()), [dispatch])
  const forgotPassword = useCallback(
    (email) => dispatch(forgotPasswordThunk(email)),
    [dispatch],
  )
  const resetPassword = useCallback(
    (payload) => dispatch(resetPasswordThunk(payload)),
    [dispatch],
  )
  const updatePassword = useCallback(
    (payload) => dispatch(updatePasswordThunk(payload)),
    [dispatch],
  )
  const updateProfile = useCallback(
    (payload) => dispatch(updateProfileThunk(payload)),
    [dispatch],
  )

  return {
    authUser,
    isLoggingIn,
    isSigningUp,
    isCheckingAuth,
    isUpdatingProfile,
    isUpdatingPassword,
    isResettingPassword,
    isRequestingForToken,

    register,
    login,
    logout,
    getUser,
    forgotPassword,
    resetPassword,
    updatePassword,
    updateProfile,
  }
}
