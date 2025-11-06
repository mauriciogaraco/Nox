/* eslint-disable @typescript-eslint/ban-ts-comment */
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Slider } from "../../components/atoms/Slider";
import { useGetMenuQuery } from "@/store/features/api/productsApi";
import { DataError } from "@/components/atoms/DataError";
import { EmptyData } from "@/components/atoms/EmptyData";
import { LoadingWithGlow } from "@/components/atoms/LoadingWhithGlow";
import DOMPurify from "dompurify";
import { slugify } from "@/utils/slugify";
import { useScrollSpy } from "@/hooks/useScrollSpy";
import { MenuTabs } from "@/components/atoms/menu/MenuTabs";
import { CategorySection } from "@/components/atoms/menu/CategorySection";
import { useGetPageBySlugQuery } from "@/store/features/api/pageApi";

const STICKY_OFFSET = 120; // compensa tu header sticky
type Section = { key: string; html: string };
type Layout = { sections: Section[]; css?: string };

const Menu = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoading, data: dataMenu, isError } = useGetMenuQuery();
  const { data: pageData } = useGetPageBySlugQuery("home");

  const { bakeryHtml, cssFromBackend } = useMemo(() => {
    let bakery = "";
    let css = "";
    if (!pageData) return { bakeryHtml: bakery, cssFromBackend: css };
    const raw = pageData.layout as unknown;
    let obj: Layout = { sections: [] };
    if (typeof raw === "string") {
      try {
        obj = JSON.parse(raw) as Layout;
      } catch {
        return { bakeryHtml: "", cssFromBackend: "" };
      }
    } else if (raw && typeof raw === "object") {
      obj = raw as Layout;
    }
    bakery = obj.sections?.find((s) => s.key === "HomeHeroBakery")?.html ?? "";
    css = obj.css || "";
    return { bakeryHtml: bakery, cssFromBackend: css };
  }, [pageData]);

  // Saneador para permitir estilos inline controlados
  const sanitize = useCallback((rawHtml: string) => {
    const unescaped = rawHtml.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    return DOMPurify.sanitize(unescaped, { ADD_ATTR: ["style", "class"] });
  }, []);

  const sections = useMemo<string[]>(
    () => (dataMenu ? dataMenu.map((cat) => cat.category) : []),
    [dataMenu]
  );
  const sectionIds = useMemo(() => sections.map(slugify), [sections]);

  const [activeTab, setActiveTab] = useState<string>("");

  // init active tab cuando haya datos
  useEffect(() => {
    if (sectionIds.length > 0 && !activeTab) {
      setActiveTab(sectionIds[0]);
    }
  }, [sectionIds, activeTab]);

  const suppressSpyUntil = useRef<number>(0);

  useScrollSpy(sectionIds, STICKY_OFFSET, (id) => {
    // ⛔ ignora actualizaciones del spy mientras estamos haciendo smooth scroll por click
    if (Date.now() < suppressSpyUntil.current) return;
    setActiveTab(id);
  });

  // hash → scroll
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.slice(1);
      const el = document.getElementById(id);
      if (el) {
        window.scrollTo({
          top: el.offsetTop - STICKY_OFFSET,
          behavior: "smooth",
        });
      }
    }
  }, [location.hash]);

  const handleTabClick = (id: string) => {
    suppressSpyUntil.current = Date.now() + 800; // ~duración del smooth scroll
    const el = document.getElementById(id);

    if (el) {
      // con scroll-margin-top en la sección (ver paso 2) ya no necesitas cálculos manuales
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    // marcamos visualmente la tab de inmediato
    setActiveTab(id);
  };

  const handleItemClick = (category: string, productId: string) => {
    navigate(`/products/${slugify(category)}/${productId}`);
  };

  if (isLoading) return <LoadingWithGlow />;

  if (dataMenu?.length === 0)
    return <EmptyData title={"No Products to show"} darkTheme={false} />;

  if (isError)
    return (
      <DataError
        title={"Error to load Menu"}
        lighting={true}
        darkTheme={true}
      />
    );

  const tabs = sectionIds.map((id, i) => ({ id, label: sections[i] }));
  return (
    <div className="menu-wrapper">
      {cssFromBackend && (
        <style
          dangerouslySetInnerHTML={{
            __html: cssFromBackend.replace(/\\"/g, '"'),
          }}
        />
      )}

      {bakeryHtml ? (
        <div dangerouslySetInnerHTML={{ __html: sanitize(bakeryHtml) }} />
      ) : (
        <Slider />
      )}
      <div>
        <div className="border-b border-gray-300"></div>
        <MenuTabs items={tabs} activeId={activeTab} onSelect={handleTabClick} />

        <div className="bg-[#3948a4]">
          {dataMenu?.map((cat, i) => {
            const id = sectionIds[i];
            return (
              <CategorySection
                key={id}
                id={id}
                //@ts-ignore
                cat={cat}
                onItemClick={handleItemClick}
              />
            );
          })}
        </div>
        <Outlet />
      </div>
    </div>
  );
};

export default Menu;
