import { useEffect, useRef } from "react";

type SetActive = (id: string) => void;

/**
 * Observa ids de secciones y ajusta active en función del scroll.
 * - offsetTop: píxeles por debajo del top del viewport que consideramos “umbral” (compensa header sticky)
 */
export function useScrollSpy(ids: string[], offsetTop: number, setActive: SetActive) {
  const ticking = useRef(false);

  useEffect(() => {
    if (!ids || ids.length === 0) return;

    const handle = () => {
      ticking.current = false;

      const viewportH = window.innerHeight || document.documentElement.clientHeight;
      const markerY = Math.max(0, Math.min(viewportH - 1, offsetTop)); // seguridad

      let bestId = ids[0];
      let bestDist = Number.POSITIVE_INFINITY;

      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;

        const rect = el.getBoundingClientRect();
        const topDist = Math.abs(rect.top - markerY);

        // Preferimos la sección que cruza por el umbral,
        // pero si aún no llega, elegimos la más cercana hacia arriba.
        const isInView =
          rect.top <= markerY && rect.bottom >= markerY; // atraviesa el umbral

        if (isInView) {
          if (topDist < bestDist) {
            bestDist = topDist;
            bestId = id;
          }
        } else {
          // si ninguna cruza, quedarnos con la más cercana hacia arriba
          if (rect.top < markerY && topDist < bestDist) {
            bestDist = topDist;
            bestId = id;
          }
        }
      }

      // Último fallback: si estamos casi al fondo, forzar la última sección
      const nearBottom =
        Math.abs(
          window.scrollY + viewportH - (document.body.scrollHeight || document.documentElement.scrollHeight)
        ) < 4;
      if (nearBottom) {
        bestId = ids[ids.length - 1];
      }

      setActive(bestId);
    };

    const onScroll = () => {
      if (!ticking.current) {
        window.requestAnimationFrame(handle);
        ticking.current = true;
      }
    };

    // Primer cálculo
    handle();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [ids, offsetTop, setActive]);
}
