// src/components/containers/PageDataContext.tsx
import { Page } from "@/store/features/api/pageApi";
import { createContext, useContext } from "react";

export interface PageDataContextValue {
  bannerPageData?: Page;
  homeData?: Page;
  menuData?: Page;
}

export const PageDataContext = createContext<PageDataContextValue>({});
export const usePageData = () => useContext(PageDataContext);
