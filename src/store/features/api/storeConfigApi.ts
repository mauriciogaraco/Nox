// src/store/services/storeConfigApi.ts

import { FetchBaseQueryError } from '@reduxjs/toolkit/query';
import { apiSlice } from './apiSlice';

export interface StoreConfig {
  taxLabel: string; 
  taxEnabled: boolean;
  taxPercent: number;
  taxFixed: number;
}

export const storeConfigApi = apiSlice.injectEndpoints({
  overrideExisting: false,
  endpoints: (build) => ({
       getStoreConfig: build.query<StoreConfig | null, void>({
      // 👇 manejamos 404 como "no hay config"
      async queryFn(_arg, _api, _extra, baseQuery) {
        const res = await baseQuery('/settings/tax');
        if (res.error) {
          const err = res.error as FetchBaseQueryError;
          if (err.status === 404) return { data: null }; // ✅ trata 404 como "sin config"
          return { error: res.error };
        }
        return { data: res.data as StoreConfig };
      },
      providesTags: ['StoreConfig'],
      // si quieres asegurar que siempre refetchee al montar:
      // keepUnusedDataFor: 0,
    }),
    updateStoreConfig: build.mutation<StoreConfig, Partial<StoreConfig>>({
      query: (body) => ({
        url: '/settings/tax',
        method: 'PUT',
        body,
      }),
      invalidatesTags: ['StoreConfig'],
    }),
  }),
});

export const {
  useGetStoreConfigQuery,
  useUpdateStoreConfigMutation,
} = storeConfigApi;
