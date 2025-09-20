import React from "react";
import { motion } from "framer-motion";
import { MdOutlineDone, MdRemove } from "react-icons/md";

type FancyCheckboxProps = {
  checked: boolean;
  onChange: (next: boolean) => void;
  label?: React.ReactNode;
  indeterminate?: boolean; // para estado parcial (select some)
  disabled?: boolean;
  className?: string; // estilos extra al wrapper
  boxClassName?: string; // estilos extra al “cuadro”
  id?: string;
};

export const FancyCheckbox: React.FC<FancyCheckboxProps> = ({
  checked,
  onChange,
  label,
  indeterminate = false,
  disabled = false,
  className = "",
  boxClassName = "",
  id,
}) => {
  const handleToggle = () => {
    if (disabled) return;
    // si está indeterminate, al click pasa a checked=true
    onChange(indeterminate ? true : !checked);
  };

  return (
    <label
      htmlFor={id}
      className={`flex items-center space-x-2 cursor-pointer select-none ${
        disabled ? "opacity-60 cursor-not-allowed" : ""
      } ${className}`}
      onClick={(e) => e.stopPropagation()} // 🆕 evita burbuja
    >
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => {
          e.stopPropagation(); // 🆕 evita burbuja
          handleToggle();
        }}
        className="hidden"
        aria-checked={indeterminate ? "mixed" : checked}
        disabled={disabled}
      />
      <motion.div
        whileTap={{ scale: disabled ? 1 : 0.95 }}
        onClick={(e) => {
          // 🆕 evita burbuja
          e.stopPropagation();
          handleToggle();
        }}
        className={`w-6 h-6 flex-shrink-0 border-2 rounded transition-all duration-200 flex justify-center items-center
          ${
            checked || indeterminate
              ? "bg-sapphire-700 border-sapphire-600"
              : "bg-transparent border-gray-500"
          }
          ${boxClassName}
        `}
      >
        {indeterminate ? (
          <MdRemove className="w-4 h-4 text-white" />
        ) : checked ? (
          <MdOutlineDone className="w-4 h-4 text-white" />
        ) : null}
      </motion.div>
      {label ? <span className="text-white text-sm">{label}</span> : null}
    </label>
  );
};

export default FancyCheckbox;
