import { configureStore } from '@reduxjs/toolkit';
import searchReducer from './slices/searchSlice';
import { productsApi } from './services/productsApi';

export const store = configureStore({
  reducer: {
    search: searchReducer,
    [productsApi.reducerPath]: productsApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(productsApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
export type AppStore = typeof store;
