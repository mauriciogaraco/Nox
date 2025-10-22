/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable @typescript-eslint/no-unused-vars */
// src/features/optionGroups/optionGroupApi.ts
import { OptionGroup, OptionValue } from '@/types/system';
import { apiSlice } from '../api/apiSlice';
import { BulkAddPayload, BulkAddResp, GetOptionSourcesParams, GetOptionSourcesResp } from './types/optionGroup';

// 🔽 Añade estos tipos (arriba del injectEndpoints, o en tu types)
type CloneOptionValueToGroupPayload = {
  valueId: string;
  targetGroupId: string;
  override?: {
    name?: string;
    extraPrice?: number;
    imageUrl?: string;
    description?: string;
  };
};type BulkClonePayload =
  | {
      sourceValueId: string;
      targetGroupIds: string[];
      onConflict?: 'skip' | 'overwrite';
      matchBy?: 'name' | 'productRefId';
    }
  | {
      template: {
        name: string;
        extraPrice?: number;
        imageUrl?: string;
        description?: string;
        productRefId?: string | null;
      };
      targetGroupIds: string[];
      onConflict?: 'skip' | 'overwrite';
      matchBy?: 'name' | 'productRefId';
    };

type BulkCloneResponse = {
  created: number;
  updated: number;
  skipped: number;
  results: Array<{ groupId: string; action: 'created'|'updated'|'skipped'; valueId: string }>;
};

// --- Tipos (colócalos junto a los demás tipos de ese archivo) ---
type BulkDeleteByNamePayload = {
  name: string;
  dryRun?: boolean;
};

type BulkDeleteByNameResponse = {
  // respuesta en modo normal
  deleted?: { productOptionValueCount: number; optionValueCount: number };
  name?: string;

  // respuesta cuando no hay matches
  count?: number; // 0
  note?: string;
  matches?: Array<{ id: string; name: string; groupId: string; productRefId: string | null }>;

  // respuesta en dryRun
  dryRun?: true;
  wouldDelete?: { optionValueCount: number };
};

type CreateOptionValueFromProductPayload = {
  targetGroupId: string;
  productRefId: string;
  override?: {
    name?: string;
    extraPrice?: number;
    imageUrl?: string;
    description?: string;
  };
};

type BulkStatusPayload =
  | { isAvailable: boolean; name: string | string[] }
  | { isAvailable: boolean; productRefId: string };

type BulkStatusResponse = { count: number };




export const optionGroupApi = apiSlice.injectEndpoints({
  endpoints: (build) => ({

    // GRUPO DE OPCIONES

    // 1. Listar todos los grupos
    getOptionGroups: build.query<OptionGroup[], void>({
      query: () => ({ url: '/option-group', method: 'GET' }),
   providesTags: (result = []) => [
  { type: 'OptionGroup' as const, id: 'LIST' },
  ...result.map((g) => ({ type: 'OptionGroup' as const, id: g.id })),
]
    }),

    // 2. Obtener un grupo por ID
    getOptionGroup: build.query<OptionGroup, string>({
      query: (groupId) => ({ url: `/option-group/${groupId}`, method: 'GET' }),
      providesTags: (_res, _err, groupId) => [{ type: 'OptionGroup' as const, id: groupId }],
    }),

    // 3. Crear grupo
    createOptionGroup: build.mutation<OptionGroup, Partial<OptionGroup>>({
      query: (newGroup) => ({
        url: '/option-group',
        method: 'POST',
        body: newGroup,
      }),
      invalidatesTags: [{ type: 'OptionGroup', id: 'LIST' }],
    }),

updateOptionGroup: build.mutation<OptionGroup, OptionGroup>({
  // @ts-ignore
  query: ({ groupId, ...patch }) => ({
    url: `/option-group/${groupId}`,
    method: 'PUT',
    body: patch,
  }),
  // @ts-ignore
  invalidatesTags: (_res, _err, { groupId }) => [
    { type: 'OptionGroup' as const, id: groupId },
    { type: 'OptionGroup' as const, id: 'LIST' },
    { type: 'OptionValue' as const, id: 'LIST' },
    { type: 'OptionValue' as const, id: `LIST-${groupId}` },
  ],
  //@ts-ignore
  async onQueryStarted({ groupId }, { dispatch, queryFulfilled }) {
    try {
      await queryFulfilled;
    } finally {
      // 👇 empuje imperativo post-commit
      dispatch(
        apiSlice.util.invalidateTags([
          { type: 'OptionGroup', id: groupId },
          { type: 'OptionValue', id: `LIST-${groupId}` },
          { type: 'OptionValue', id: 'LIST' },
        ])
      );
    }
  },
})
,

    // 5. Borrar grupo
    deleteOptionGroup: build.mutation<{ success: boolean; groupId: string }, string>({
      query: (groupId) => ({
        url: `/option-group/${groupId}`,           // tal como lo tienes en tu router
        method: 'DELETE',
      }),
       invalidatesTags: (_res, _err, groupId) => [
      { type: 'OptionGroup', id: groupId },
      { type: 'OptionGroup', id: 'LIST' },
    ],
    }),


// optionGroupApi.ts
getOptionValues: build.query<OptionValue[], string>({
  query: (groupId) => ({
    url: `/option-group/${groupId}/values`,
    method: 'GET',
  }),
  providesTags: (result, _err, groupId) => [
    // 🔑 puente con el grupo
    { type: 'OptionGroup' as const, id: groupId },

    // y las tags de valores (lista + por grupo + por item)
    { type: 'OptionValue' as const, id: 'LIST' },
    { type: 'OptionValue' as const, id: `LIST-${groupId}` },
    ...(result?.length ? result.map(v => ({ type: 'OptionValue' as const, id: v.id })) : []),
  ],
}),


    // 7. Obtener un valor por ID
    getOptionValue: build.query<OptionValue, { groupId: string; valueId: string }>({
      query: ({ groupId, valueId }) => ({
        url: `/option-group/${groupId}/values/${valueId}`,
        method: 'GET',
      }),
      providesTags: (_res, _err, { valueId }) => [{ type: 'OptionValue' as const, id: valueId }],
    }),

    // 8. Crear valor
    createOptionValue: build.mutation<OptionValue, { groupId: string; newValue: Partial<OptionValue> }>({
      query: ({ groupId, newValue }) => ({
        url: `/option-group/${groupId}/values`,
        method: 'POST',
        body: newValue,
      }),
      invalidatesTags: [{ type: 'OptionValue', id: 'LIST' }],
    }),
  // 9. Actualizar valor
    updateOptionValue: build.mutation<
      OptionValue,
      { groupId: string; valueId: string; data: Partial<OptionValue> }
    >({
      query: ({ groupId, valueId, data }) => ({
        url: `/option-group/${groupId}/values/${valueId}`,
        method: 'PUT',
        body:data,
      }),
      invalidatesTags: (_res, _err, { groupId, valueId }) => [
        { type: 'OptionValue' as const, id: valueId },
        { type: 'OptionValue', id: `LIST-${groupId}` },
      ],
    }),

    // 10. Borrar valor
    deleteOptionValue: build.mutation<{ success: boolean; valueId: string }, { groupId: string; valueId: string }>({
      query: ({ groupId, valueId }) => ({
        url: `/option-group/${groupId}/values/${valueId}`,
        method: 'DELETE',
      }),
      invalidatesTags: (_res, _err, { groupId,valueId }) => [
        { type: 'OptionValue' as const, id: valueId },
        { type: 'OptionValue', id: 'LIST' },
        { type: 'OptionValue' as const, id: `LIST-${groupId}` },
      ],
    }),
// ✅ 11) Clonar un OptionValue a otro grupo
cloneOptionValueToGroup: build.mutation<OptionValue, CloneOptionValueToGroupPayload>({
  query: ({ valueId, targetGroupId, override }) => ({
    url: `/option-values/${valueId}/clone-to-group`,
    method: 'POST',
    body: { targetGroupId, override },
  }),
  invalidatesTags: (_res, _err, { targetGroupId }) => [
    { type: 'OptionValue' as const, id: 'LIST' },
    { type: 'OptionGroup' as const, id: targetGroupId },
  ],
}),

// ✅ 12) Crear OptionValue desde un Product (productRefId)
createOptionValueFromProduct: build.mutation<OptionValue, CreateOptionValueFromProductPayload>({
  query: ({ targetGroupId, productRefId, override }) => ({
    url: `/option-values/from-product`,
    method: 'POST',
    body: { targetGroupId, productRefId, override },
  }),
  invalidatesTags: (_res, _err, { targetGroupId }) => [
    { type: 'OptionValue' as const, id: 'LIST' },
    { type: 'OptionGroup' as const, id: targetGroupId },
  ],
}),

// ✅ 13) Activar/Desactivar en lote (bulk availability)
bulkUpdateOptionValuesStatus: build.mutation<BulkStatusResponse, BulkStatusPayload>({
  query: (payload) => ({
    url: `/option-values/bulk-status`,
    method: 'POST',
    body: payload,
  }),
  invalidatesTags: [{ type: 'OptionValue' as const, id: 'LIST' }],
}),
bulkCloneOptionValue: build.mutation<BulkCloneResponse, BulkClonePayload>({
  query: (payload) => ({
    url: `/option-values/bulk-clone`,
    method: 'POST',
    body: payload,
  }),
  // Invalidar lo necesario; por simplicidad, invalida lista general
  invalidatesTags: [{ type: 'OptionValue', id: 'LIST' }],
}),
// --- Endpoint (inserta dentro de endpoints: (build) => ({ ... })) ---
bulkDeleteOptionValuesByName: build.mutation<BulkDeleteByNameResponse, BulkDeleteByNamePayload>({
  query: (payload) => ({
    url: `/option-values/bulk-delete-by-name`,
    method: 'POST',
    body: payload,
  }),
  invalidatesTags: [{ type: 'OptionValue' as const, id: 'LIST' }],
}),
// eslint-disable-next-line @typescript-eslint/no-explicit-any
getOptionSources: build.query<any, GetOptionSourcesParams>({
  query: (args) => ({
    url: "/option-group/all-opt",
    params: {
      source: args.source ?? "all",
      q: args.q ?? "",

      pageProducts: args.pageProducts,
      limitProducts: args.limitProducts,

      pageOptions: args.pageOptions,
      limitOptions: args.limitOptions,
    },
  }),
  // muy importante: incluir page/limit en la cache key
  serializeQueryArgs: ({ endpointName, queryArgs }) => {
    return `${endpointName}|${JSON.stringify({
      source: queryArgs?.source ?? "all",
      q: queryArgs?.q ?? "",
      pageProducts: queryArgs?.pageProducts ?? null,
      limitProducts: queryArgs?.limitProducts ?? null,
      pageOptions: queryArgs?.pageOptions ?? null,
      limitOptions: queryArgs?.limitOptions ?? null,
    })}`;
  },
  // y preferimos refetch cuando cambian args
  keepUnusedDataFor: 0,
  // note: refetchOnFocus/refetchOnReconnect are not valid endpoint options here;
  // configure them via createApi defaultOptions or via hook call if needed.
  providesTags: [{ type: "OptionSources", id: "LIST" }],
}),
       /** POST /option-groups/:groupId/option-values/bulk-add */
    bulkAddOptionValues: build.mutation<BulkAddResp, { groupId: string; body: BulkAddPayload }>({
      query: ({ groupId, body }) => ({
        url: `/option-groups/${groupId}/option-values/bulk-add`,
        method: "POST",
        body,
      }),
      // Invalida listas relacionadas para refrescar UI
      invalidatesTags: (_res, _err, arg) => [
        { type: "OptionValue" as const, id: "LIST" },
        // Si manejas tags por grupo:
        { type: "OptionValue" as const, id: `GROUP_${arg.groupId}` },
      ],
    }),
  }),
  overrideExisting: false,
});


// Hooks auto-generados
export const {
  useGetOptionGroupsQuery,
  useGetOptionGroupQuery,
  useCreateOptionGroupMutation,
  useUpdateOptionGroupMutation,
  useDeleteOptionGroupMutation,
  useGetOptionValuesQuery,
  useGetOptionValueQuery,
  useCreateOptionValueMutation,
  useUpdateOptionValueMutation,
  useDeleteOptionValueMutation,
  useCloneOptionValueToGroupMutation,
  useCreateOptionValueFromProductMutation,
  useBulkUpdateOptionValuesStatusMutation,
  useBulkCloneOptionValueMutation,
  useBulkDeleteOptionValuesByNameMutation,
    useGetOptionSourcesQuery,
  useLazyGetOptionSourcesQuery,
  useBulkAddOptionValuesMutation,

} = optionGroupApi;
