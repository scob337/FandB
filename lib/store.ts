import { configureStore } from '@reduxjs/toolkit'
import { articlesApi } from './api/articlesApi'
import { categoriesApi } from './api/categoriesApi'
import { authApi } from './api/authApi'
import { mediaApi } from './api/mediaApi'
import uiReducer from './slices/uiSlice'
import authReducer from './slices/authSlice'

export const store = configureStore({
  reducer: {
    ui: uiReducer,
    auth: authReducer,
    [articlesApi.reducerPath]: articlesApi.reducer,
    [categoriesApi.reducerPath]: categoriesApi.reducer,
    [authApi.reducerPath]: authApi.reducer,
    [mediaApi.reducerPath]: mediaApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(
      articlesApi.middleware,
      categoriesApi.middleware,
      authApi.middleware,
      mediaApi.middleware,
    ),
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
