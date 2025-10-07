
import { apiSlice } from '../api/apiSlice'

export interface Image {
  filename: string;
  url: string;
   thumbUrl?: string | null;
}

export interface GetImagesResponse {
  images: Image[];
    paging: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasPrev: boolean;
    hasNext: boolean;
  };
}

interface GetImageDetailsResponse {
  filename: string
  url: string
  size: number
  createdAt: string
}

interface UploadImageResponse {
  message: string
  image: Image
}

interface DeleteImageResponse {
  message: string
}

interface UpdateImageResponse {
  message: string
  image: Image
}

export const uploadApi = apiSlice.injectEndpoints({
  overrideExisting: false,
  endpoints: (build) => ({
 
 getImages: build.query<GetImagesResponse, { page?: number; limit?: number }>({
      query: (args = {}) => {
        const page = args.page ?? 1;
        const limit = args.limit ?? 12;
        return `/upload/getImages?page=${page}&limit=${limit}`;
      },
      providesTags: (_res, _err, arg) => [
        { type: "Images", id: "LIST" },
        { type: "Images", id: `PAGE-${arg.page ?? 1}-${arg.limit ?? 12}` },
      ],
    }),
    
    // GET /upload/:filename
    getImageDetails: build.query<GetImageDetailsResponse, string>({
      query: (filename) => `/upload/${filename}`,
      providesTags: (result, error, filename) => [{ type: 'Images', id: filename }],
    }),

    // POST /upload/create
    uploadImage: build.mutation<UploadImageResponse, FormData>({
      query: (formData) => ({
        url: '/upload/create',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Images'],
    }),
    // ✅ NUEVO: bulk
    uploadImagesBulk: build.mutation<
      { message: string; success: { filename: string; url: string }[]; failed: { originalName: string; reason: string }[]; counts: { success: number; failed: number; total: number } },
      FormData
    >({
      query: (formData) => ({
        url: '/upload/bulk',
        method: 'POST',
        body: formData,
      }),
      invalidatesTags: ['Images'],
    }),

    // DELETE /upload/:filename
    deleteImage: build.mutation<DeleteImageResponse, string>({
      query: (filename) => ({
        url: `/upload/${filename}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Images'],
    }),

    // PUT /upload/:filename
    updateImage: build.mutation<
      UpdateImageResponse,
      { filename: string; formData: FormData }
    >({
      query: ({ filename, formData }) => ({
        url: `/upload/${filename}`,
        method: 'PUT',
        body: formData,
      }),
      invalidatesTags: (result, error, { filename }) => [
        { type: 'Images', id: filename },
        'Images',
      ],
    }),
  }),
})

export const {
  useGetImagesQuery,
  useGetImageDetailsQuery,
  useUploadImageMutation,
  useDeleteImageMutation,
  useUpdateImageMutation,
  useUploadImagesBulkMutation
} = uploadApi
