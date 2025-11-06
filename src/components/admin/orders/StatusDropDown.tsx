// components/admin/StatusDropdown.tsx
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MoreVertical } from "lucide-react";

type StatusDropdownProps = {
  items: string[]; // e.g. STATUS_OPTIONS.filter(s => s !== 'all')
  value: string; // estado activo actual
  onChange: (next: string) => void;
  disabled?: boolean;
  buttonClassName?: string; // opcional: para estilizar el botón
};

export const StatusDropdown: React.FC<StatusDropdownProps> = ({
  items,
  value,
  onChange,
  disabled,
  buttonClassName,
}) => {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    maxH: number;
  }>({
    top: 0,
    left: 0,
    maxH: 256,
  });

  const close = () => setOpen(false);
  const toggle = () => setOpen((v) => !v);

  // Calcula posición con auto-flip (abajo si hay espacio, si no arriba)
  const computePosition = () => {
    const btn = btnRef.current;
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const margin = 8;
    const menuW = 192; // ~ w-48
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;

    // Preferir alinear a la derecha del botón
    let left = rect.right - menuW;
    if (left < margin) left = Math.min(rect.left, viewportW - menuW - margin);

    // Intentar debajo; si no cabe, ubicar arriba
    const spaceBelow = viewportH - rect.bottom - margin;
    const spaceAbove = rect.top - margin;
    const willOpenDown = spaceBelow >= 160 || spaceBelow >= spaceAbove; // heurística

    let top = willOpenDown ? rect.bottom + margin : rect.top - margin;
    // Si abre arriba, restar alto estimado (se ajusta con maxH)
    if (!willOpenDown) {
      // Estimamos 240px y luego limitamos con maxH
      top -= 240;
    }

    // Limitar dentro del viewport
    if (left + menuW + margin > viewportW) left = viewportW - menuW - margin;
    if (left < margin) left = margin;

    // Altura máxima para evitar corte y añadir scroll interno
    const maxH = willOpenDown
      ? Math.max(120, viewportH - top - margin) // abajo
      : Math.max(120, rect.top - margin); // arriba

    setCoords({ top: Math.max(margin, top), left, maxH });
  };

  // Recalcular al abrir
  useLayoutEffect(() => {
    if (open) computePosition();
  }, [open]);

  // Cerrar con click fuera y Escape, y recomputar en scroll/resize
  useEffect(() => {
    if (!open) return;

    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Node;
      if (menuRef.current?.contains(target)) return;
      if (btnRef.current?.contains(target)) return;
      close();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    const onScrollOrResize = () => {
      // si el botón ya no está en viewport, cerramos; si sigue, reposicionar
      const rect = btnRef.current?.getBoundingClientRect();
      if (!rect) return close();
      const offscreen =
        rect.bottom < 0 ||
        rect.top > window.innerHeight ||
        rect.right < 0 ||
        rect.left > window.innerWidth;
      if (offscreen) close();
      else computePosition();
    };

    document.addEventListener("mousedown", onDocClick);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);

    return () => {
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [open]);

  const handleSelect = (s: string) => {
    if (disabled) return;
    onChange(s);
    close(); // cerrar al seleccionar
  };

  return (
    <>
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={toggle}
        className={buttonClassName ?? "p-1 hover:bg-gray-800 rounded-md"}
      >
        <MoreVertical className="h-5 w-5 text-gray-300" />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              zIndex: 50,
              width: 192,
              maxHeight: coords.maxH,
            }}
            className="origin-top-right rounded-md border border-gray-700 bg-[#0b1020] shadow-lg"
          >
            <ul className="py-1 overflow-y-auto">
              {items.map((s) => (
                <li key={s}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleSelect(s)}
                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-800 ${
                      value === s
                        ? "text-sapphire-400 font-semibold"
                        : "text-gray-200"
                    }`}
                  >
                    {s}
                  </button>
                </li>
              ))}
            </ul>
            {/* ✅ Botón para cerrar manualmente */}
            <div className="border-t border-gray-700">
              <button
                type="button"
                onClick={close}
                className="w-full px-3 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-800"
              >
                Close
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
