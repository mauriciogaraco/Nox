import React from "react";

interface TabItem {
  id: string;
  label: string; // en tu caso estás mostrando el slug; si quieres mostrar el nombre “bonito”, pásalo aquí
}
interface Props {
  items: TabItem[];
  activeId: string;
  onSelect: (id: string) => void;
}

export const MenuTabs: React.FC<Props> = ({ items, activeId, onSelect }) => {
  return (
    <div
      className="font-ArialBold z-40 py-2 transition-all bg-black-night-950 text-white sticky"
      style={{ top: "var(--banner-height)" }}
    >
      <div className="tab-container">
        <ul className="flex justify-evenly gap-4 px-4">
          {items.map((t) => (
            <li
              key={t.id}
              onClick={() => onSelect(t.id)}
              className={`cursor-pointer py-2 border-b-2 transition-all ${
                activeId === t.id ? "border-white" : "border-transparent"
              } text-[clamp(10px,1.5vw,16px)] select-none`}
              aria-current={activeId === t.id ? "page" : undefined}
            >
              {t.label}
            </li>
          ))}
        </ul>
      </div>

      <style>{`
        .tab-container::-webkit-scrollbar { display: none; }
        .tab-container { -ms-overflow-style: none; scrollbar-width: none; overflow-x: auto; }
        @media (min-width: 1025px) and (max-width: 1088px) {
          .menu-wrapper, .tab-container { overflow-x: hidden; }
        }
      `}</style>
    </div>
  );
};
