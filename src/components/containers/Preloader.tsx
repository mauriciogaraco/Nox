// src/components/containers/Preloader.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGetPageBySlugQuery } from "@/store/features/api/pageApi";
import { PageDataContext } from "./PageDataContext";

interface PreloaderProps {
  children: React.ReactNode;
  imageSources: string[];
  /** tiempo máximo de espera (ms) antes de continuar aunque falte algo */
  maxWaitMs?: number;
}

async function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = () => resolve(); // no bloquea por error de imagen
    // decode() evita flashes en navegadores modernos
    img.src = src;
    if ("decode" in img) {
      (img.decode?.() as Promise<void>).then(resolve).catch(resolve);
    }
    if (img.complete) resolve();
  });
}

const Preloader: React.FC<PreloaderProps> = ({
  children,
  imageSources,
  maxWaitMs = 5000,
}) => {
  const [imagesReady, setImagesReady] = useState(false);
  const [ready, setReady] = useState(false);
  const mountedRef = useRef(true);

  // RTK Query – páginas que quieres tener listas
  const banner = useGetPageBySlugQuery("banner");
  const home = useGetPageBySlugQuery("home");
  const menu = useGetPageBySlugQuery("menu");

  // deduplicar y filtrar falsy
  const uniqueSources = useMemo(
    () => Array.from(new Set(imageSources.filter(Boolean))),
    [imageSources]
  );

  // Preload imágenes en paralelo
  useEffect(() => {
    mountedRef.current = true;
    (async () => {
      await Promise.all(uniqueSources.map(preloadImage));
      if (mountedRef.current) setImagesReady(true);
    })();
    return () => {
      mountedRef.current = false;
    };
  }, [uniqueSources]);

  // Timeout anti-bloqueo
  const [timedOut, setTimedOut] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setTimedOut(true), maxWaitMs);
    return () => clearTimeout(id);
  }, [maxWaitMs]);

  // Condiciones para considerar “data lista”
  const dataSuccess = banner.isSuccess && home.isSuccess && menu.isSuccess;

  const dataTerminal =
    dataSuccess || banner.isError || home.isError || menu.isError || timedOut;

  // Cuando imágenes + data están listas (o timeout), mostramos la app
  useEffect(() => {
    if (imagesReady && dataTerminal && !ready) {
      // pequeño delay para transición suave
      const id = setTimeout(() => setReady(true), 300);
      return () => clearTimeout(id);
    }
  }, [imagesReady, dataTerminal, ready]);

  return (
    <PageDataContext.Provider
      value={{
        bannerPageData: banner.data,
        homeData: home.data,
        menuData: menu.data,
      }}
    >
      <AnimatePresence>
        {!ready && (
          <motion.div
            key="preloader"
            className="fixed inset-0 flex items-center justify-center bg-midnight-950 text-white z-50"
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.p
              className="text-4xl md:text-6xl font-ArialBold text-center"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.5 }}
            >
              Loading…
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {ready && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          {children}
        </motion.div>
      )}
    </PageDataContext.Provider>
  );
};

export default Preloader;
