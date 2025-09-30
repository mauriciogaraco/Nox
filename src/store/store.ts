// src/store/store.ts
import { configureStore, combineReducers } from '@reduxjs/toolkit';
import { apiSlice } from './features/api/apiSlice';

import addressReducer from './features/slices/addressSlice';
import ordersReducer from './features/slices/orderSlice';
import authReducer from './features/slices/authSlice';
import whishlistReducer from './features/slices/whishlistSlice';

// ===== PERSIST (solo para la app real) =====
import {
  persistStore,
  persistReducer,
  FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER,
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

// --- Reducer base, sin persist ---
export const makeRootReducer = () =>
  combineReducers({
    address: addressReducer,
    auth: authReducer,
    whishlist: whishlistReducer,
    orders: ordersReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  });

// ===== Store de producción (con persist) =====
const rootPersistConfig = {
  key: 'root',
  version: 1,
  storage,
  whitelist: ['auth', 'orders', 'whishlist'],
};

const persistedReducer = persistReducer(rootPersistConfig, makeRootReducer());

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    // @ts-expect-error (redux-persist serializable warnings)
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
      },
    }).concat(apiSlice.middleware),
});

export const persistor = persistStore(store);

// Tipos de la app (store persistido)
export type AppDispatch = typeof store.dispatch;
export type RootState = ReturnType<typeof store.getState>;

// ===== Store de TEST (sin persist) =====
export const setupStore = (preloadedState?: Partial<ReturnType<typeof makeRootReducer>>) => {
  const reducer = makeRootReducer();
  return configureStore({
    reducer,
    preloadedState: preloadedState ,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false }).concat(apiSlice.middleware),
  });
};

// Tipos útiles para tests
export type TestStore = ReturnType<typeof setupStore>;
export type TestRootState = ReturnType<typeof makeRootReducer>;
