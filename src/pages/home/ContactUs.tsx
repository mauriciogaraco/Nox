// src/pages/Contact.tsx
import React, { useEffect } from "react";
import DOMPurify from "dompurify";

import { useGetPageBySlugQuery } from "@/store/features/api/pageApi";
import { ContactusPage } from "./contactusPage";
import RestaurantMap from "@/components/atoms/home/RestaurantMap";
import { useLocation } from "react-router-dom";

type Section = { key: string; html: string };
type Layout = { sections: Section[]; css?: string };

export const ContactUs = () => {
  const { hash } = useLocation();
  // 1) Obtener layout de la página "contact"
  const {
    data: pageData,
    error: pageError,
    isLoading,
  } = useGetPageBySlugQuery("contact-us");

  // 2) Helper para renderizar una sección cualquiera
  const renderRawHtml = (html: string) => {
    // a) Des-escapar comillas/barras del string proveniente del backend
    const unescaped = html.replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    // b) Saneamiento XSS
    const clean = DOMPurify.sanitize(unescaped);
    return <div dangerouslySetInnerHTML={{ __html: clean }} />;
  };

  // 5) Extraer layout y css cuando la petición sea OK
  let sections: Section[] = [];
  let cssFromBackend = "";

  useEffect(() => {
    if (!hash) return;
    // espera a que el HTML y el mapa estén en el DOM
    const tryScroll = () => {
      const id = hash.startsWith("#") ? hash.slice(1) : hash;
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return true;
      }
      return false;
    };
    // intenta ahora, y reintenta un tick por si el HTML vino async
    if (!tryScroll()) {
      const t = setTimeout(tryScroll, 0);
      return () => clearTimeout(t);
    }
  }, [hash, isLoading, sections.length]);
  // 3) Loading
  if (isLoading) {
    return <div className="text-center py-10">Loading...</div>;
  }

  // 4) Si hay error o no hay datos, renderizamos fallback ContactusPage
  const hasError = Boolean(pageError) || !pageData;

  if (!hasError) {
    const layout = pageData.layout as unknown;
    let layoutObj: Layout = { sections: [] };

    if (typeof layout === "string") {
      try {
        layoutObj = JSON.parse(layout);
      } catch {
        layoutObj = { sections: [] };
      }
    } else if (layout && typeof layout === "object") {
      layoutObj = layout as Layout;
    }

    sections = layoutObj.sections || [];
    cssFromBackend = layoutObj.css || "";
  }

  // 6) Render
  if (hasError) {
    return <ContactusPage />;
  }

  return (
    <div className="justify-center lg:pt-6">
      {/* Inyectar CSS del backend si viene */}
      {cssFromBackend && (
        <style
          dangerouslySetInnerHTML={{
            __html: cssFromBackend.replace(/\\"/g, '"'),
          }}
        />
      )}

      {/* Renderizar TODAS las secciones que vengan en layout.sections, en orden */}
      <div className="flex flex-col items-center">
        <div className="w-full">
          {sections.length > 0 ? (
            sections.map((sec) => (
              <div key={sec.key}>{renderRawHtml(sec.html)}</div>
            ))
          ) : (
            // Si la página existe pero no trae secciones, usamos el fallback también
            <ContactusPage />
          )}
        </div>
        <div id="map" className="w-full mt-10 scroll-mt-[120px]">
          <RestaurantMap />
        </div>
      </div>
    </div>
  );
};

export default ContactUs;
