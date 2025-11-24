export interface ProductSend {
  name: string;
  description: string;
  price: number;
  salePrice?: number;
  packMaxItems?: number;
  options: unknown;
  category: string;
  imageLeftUrl: string;
  isOptionItem?: boolean;
  packOptionSurcharge?: number;
  sortOrder?: number;

    hasSpecifications?: boolean;
  specificationsTitle?: string;
}
// Definición de la interfaz para un producto.
export interface Product {
  packOptionSurcharge: number;
  isOptionItem: boolean;
  id?: number; // opcional en caso de nuevo producto
  name: string;
  price: number;
  salePrice?: number;
  isCustomizable: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  options?: any; // Array de ProductOption serializado
  specifications?: string;
  category: string;
  imageLeft?: { url: string; blurHash: string };
  description?: string;
  type: "Seasonal" | "Regular" | "Limited";
  sortOrder?: number;
  packMaxItems?: number; // máximo de ítems que puede contener el pack (opcional)
    hasSpecifications?: boolean;
  specificationsTitle?: string;
}