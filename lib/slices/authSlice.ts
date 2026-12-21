import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { UserProfile } from '@/lib/types'

type AuthState = {
  user: UserProfile | null
  hydrated: boolean
}

const initialState: AuthState = {
  user: null,
  hydrated: false,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<UserProfile | null>) => {
      state.user = action.payload
      state.hydrated = true
    },
    clearUser: (state) => {
      state.user = null
      state.hydrated = true
    },
  },
})

export const { setUser, clearUser } = authSlice.actions
export default authSlice.reducer
