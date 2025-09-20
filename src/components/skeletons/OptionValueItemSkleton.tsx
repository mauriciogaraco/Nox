import React from "react";

export const OptionValueItemSkleton = () => {
  return Array.from({ length: 5 }).map((_, i) => (
    <div
      key={i}
      className="flex justify-between items-center p-2 rounded bg-gray-700 animate-pulse"
    >
      <div className="flex items-center gap-2">
        {/* Imagen placeholder */}
        <div className="w-20 h-20 bg-gray-600 rounded" />
        {/* Texto placeholder */}
        <div className="flex-1 space-y-1 py-1">
          <div className="h-4 w-1/3 bg-gray-600 rounded" />
          <div className="h-3 w-1/4 bg-gray-600 rounded" />
          <div className="h-3 w-1/2 bg-gray-600 rounded italic" />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="h-4 w-4 bg-gray-600 rounded" />
        <div className="h-4 w-4 bg-gray-600 rounded" />
      </div>
    </div>
  ));
};
