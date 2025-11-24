/** -------- Tipos -------- */
export type OptionSourceProduct = {
  id: string;
  name: string;
  price: number;
  packOptionSurcharge: number;
  description: string | null;
  isOptionItem: boolean;
  imageLeft: imageLeft | null; // suele ser JSON (url, blurHash, etc.)
};
type imageLeft ={
    url: string;
    blurHash?: string;
}

export type OptionSourceOption = {
  id: string;
  name: string;
  extraPrice: number;
  imageUrl: string | null;
  description: string;
  isAvailable: boolean;
  groupId: string;
  productRefId: string | null;
};

export type CursorPage<T> = {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type SourceKind = "all" | "products" | "options";

export type GetOptionSourcesParams = {
  limitOptions?: number | null;
  pageOptions?: number | null;
  pageProducts?: number | null;
  limitProducts?: number | null;
  source?: SourceKind;             // default "all"
  q?: string;                      // búsqueda por nombre
  takeProducts?: number;           // default 10
  cursorProducts?: string | null;  // id de último item
  takeOptions?: number;            // default 10
  cursorOptions?: string | null;   // id de último item
};

export type GetOptionSourcesResp =
  | {
      source: "products";
      products: CursorPage<OptionSourceProduct>;
    }
  | {
      source: "options";
      options: CursorPage<OptionSourceOption>;
    }
  | {
      source: "all";
      products: CursorPage<OptionSourceProduct>;
      options: CursorPage<OptionSourceOption>;
    };

/** ---- Bulk add payloads ---- */
export type BulkAddProductItem = {
  type: "product";
  id: string; // productId
  name?: string;
  extraPrice?: number;
  description?: string;
  imageUrl?: string;
};

export type BulkAddOptionValueItem = {
  type: "optionValue";
  id: string; // optionValueId a clonar
  override?: {
    name?: string;
    extraPrice?: number;
    description?: string;
    imageUrl?: string;
  };
};

export type BulkAddPayload = {
  items: Array<BulkAddProductItem | BulkAddOptionValueItem>;
  skipExisting?: boolean; // default true en el backend
};

export type BulkAddResp = {
  groupId: string;
  createdCount: number;
  skippedCount: number;
  requestedCount: number;
  name: string;
  created: Array<{ id: string; name: string; extraPrice: number; productRefId: string | null }>;
};
// 🔽 Añade estos tipos (arriba del injectEndpoints, o en tu types)
export type CloneOptionValueToGroupPayload = {
  valueId: string;
  targetGroupId: string;
  override?: {
    name?: string;
    extraPrice?: number;
    imageUrl?: string;
    description?: string;
  };
}; 
export type BulkClonePayload =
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

export type BulkCloneResponse = {
  created: number;
  updated: number;
  skipped: number;
  results: Array<{ groupId: string; action: 'created'|'updated'|'skipped'; valueId: string }>;
};

// --- Tipos (colócalos junto a los demás tipos de ese archivo) ---
export type BulkDeleteByNamePayload = {
  name: string;
  dryRun?: boolean;
};

export type BulkDeleteByNameResponse = {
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

export type CreateOptionValueFromProductPayload = {
  targetGroupId: string;
  productRefId: string;
  override?: {
    name?: string;
    extraPrice?: number;
    imageUrl?: string;
    description?: string;
  };
};

export type BulkStatusPayload =
  | { isAvailable: boolean; name: string | string[] }
  | { isAvailable: boolean; productRefId: string };

export type BulkStatusResponse = { count: number };


