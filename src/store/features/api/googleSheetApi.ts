// src/store/features/api/googleSheetApi.ts
import { apiSlice } from '../api/apiSlice';

export type EntityType = 'Product' | 'Category';
export type StatusType = 'ALL' | 'AVAILABLE' | 'DISABLED' | 'OUT_OF_STOCK';

type ExportBody = {
  entity: EntityType;
  status?: StatusType;      // default ALL
  categoryId?: string;      // solo Product
  isOptionItem?: boolean;   // solo Product
  sep?: ',' | ';';          // default ';'
};

type CsvDownload = { blob: Blob; filename: string };

export const googleSheetApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({
    exportCsvPost: build.mutation<CsvDownload, ExportBody>({
      query: (body) => ({
        url: `/googleSheet/export.csv`,
        method: 'POST',
        body,
        responseHandler: async (response) => {
          const blob = await response.blob();
          const cd = response.headers.get('Content-Disposition') || '';
          const match = /filename="?([^"]+)"?/.exec(cd);
          const filename = match?.[1] || 'export.csv';
          return { blob, filename };
        },
      }),
    }),
  }),
  overrideExisting: false,
});

export const { useExportCsvPostMutation } = googleSheetApi;
