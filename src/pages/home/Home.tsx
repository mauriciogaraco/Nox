import React, { useCallback, useEffect, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import DOMPurify from "dompurify";

import { Slider } from "@/components/atoms/Slider";
import AnimatedCategories from "@/components/atoms/home/AnimatedCategories";
import { HomeSection3 } from "@/components/atoms/home/HomeSection3";
import { FotosSection4 } from "@/components/atoms/home/FotosSection4";
import { useGetPageBySlugQuery } from "@/store/features/api/pageApi";
import { NewHomeSection } from "@/components/atoms/home/NewHomeSection";

type Section = { key: string; html: string };
type Layout = { sections: Section[]; css?: string };

export const Home: React.FC = () => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement | null>(null);

  // ✅ Cargar layout remoto (no bloqueamos UI; mostramos fallback mientras)
  const {
    data: pageData,
    error: pageError,
    isLoading,
  } = useGetPageBySlugQuery("home");

  // ✅ Parse seguro del layout + CSS (memoizado)
  const { sections, cssFromBackend, hasError } = useMemo(() => {
    const res = {
      sections: [] as Section[],
      cssFromBackend: "",
      hasError: Boolean(pageError),
    };
    if (res.hasError || !pageData) return res;

    const rawLayout = pageData.layout as unknown;
    let obj: Layout = { sections: [] };

    if (typeof rawLayout === "string") {
      try {
        obj = JSON.parse(rawLayout) as Layout;
      } catch {
        return res; // deja fallbacks
      }
    } else if (rawLayout && typeof rawLayout === "object") {
      obj = rawLayout as Layout;
    }

    res.sections = obj.sections || [];
    res.cssFromBackend = obj.css || "";
    return res;
  }, [pageData, pageError]);

  // ✅ Interceptar <a href="/..."> internos dentro del HTML inyectado para evitar full reload
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Sube en el árbol por si clic en <span> dentro del <a>
      const anchor = target.closest("a") as HTMLAnchorElement | null;
      if (!anchor) return;

      const href = anchor.getAttribute("href") || "";
      const isModified =
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        (e as MouseEvent).button !== 0;

      // Solo SPA para rutas internas ("/..."), no //, no http(s), no anclas externas
      if (!isModified && href.startsWith("/") && !href.startsWith("//")) {
        e.preventDefault();
        navigate(href);
      }
    };

    root.addEventListener("click", onClick);
    return () => root.removeEventListener("click", onClick);
  }, [navigate]);

  // ✅ Sanitizador con soporte de estilos inline (necesario para gradientes/overlays)
  const sanitize = useCallback((rawHtml: string) => {
    // des-escapa comillas/barras por si vinieron doblemente escapadas
    const unescaped = rawHtml.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    return DOMPurify.sanitize(unescaped, {
      // Permitimos estilos inline controlados (DOMPurify filtra propiedades peligrosas)
      ADD_ATTR: ["style", "class"],
      // Permitimos URLs relativas en <a>
      ALLOWED_URI_REGEXP: /^(?:(?:https?|mailto|tel):|\/|#)/i,
    });
  }, []);

  // ✅ Render de una sección (memo + sanitize)
  const renderSection = useCallback(
    (key: string) => {
      const sec = sections.find((s) => s.key === key);
      if (!sec) return null;
      const clean = sanitize(sec.html);
      return <div dangerouslySetInnerHTML={{ __html: clean }} />;
    },
    [sections, sanitize]
  );

  return (
    <div ref={containerRef} className="justify-center lg:pt-6">
      {/* Inyecta CSS remoto si existe y no hubo error (no bloquea UI) */}
      {!hasError && cssFromBackend && (
        <style
          dangerouslySetInnerHTML={{
            __html: cssFromBackend.replace(/\\"/g, '"'),
          }}
        />
      )}

      {/* Hero inicial: muestra remoto si existe, si no, fallback inmediato (sin saltos) */}
      {renderSection("HomeHeroBakery") || <Slider />}

      {/* Categorías animadas siempre visibles (mejor UX mientras carga) */}
      <AnimatedCategories />

      <div className="flex flex-col items-center">
        {/* Mensajito accesible si hubo error cargando layout (sin interrumpir UI) */}
        {hasError && (
          <div
            role="status"
            aria-live="polite"
            className="text-sm text-amber-300 bg-amber-900/40 border border-amber-700 rounded px-3 py-2 my-4"
          >
            We couldn't load some dynamic sections. Showing default content.
          </div>
        )}

        <div className="pb-10 relative w-full overflow-hidden">
          <div className="relative">
            <div className="relative w-full overflow-hidden">
              {/* Sección hero azul de Columbus (o su fallback) */}
              {renderSection("HomeHeroColumbus") || <NewHomeSection />}
            </div>

            {/* Promo de catering (o fallback) */}
            {renderSection("HomeCateringPromo") || <HomeSection3 />}
          </div>

          {/* Galería / fotos (o fallback) */}
          {renderSection("FotosSection4") || <FotosSection4 />}
        </div>

        {/* Indicador de carga no intrusivo (solo informativo) */}
        {isLoading && (
          <div
            role="status"
            aria-live="polite"
            className="text-xs text-gray-400 my-2"
          >
            Loading dynamic content…
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
