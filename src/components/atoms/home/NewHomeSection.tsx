// src/components/NewHomeSection.jsx
import React from "react";
import pattern from "../../../assets/desing/75a0a7e1-147a-445b-99da-579809a854c7.png";

import cookie from "../../../assets/home/chocolate-homemade c.png";
import IceCream from "../../../assets/home/various-ice-cream-ba.png";

export const NewHomeSection = () => (
  <section className="relative w-full h-full bg-[#3948a4] overflow-hidden">
    <div
      className="absolute inset-0 opacity-25"
      style={{
        backgroundImage: `url(${pattern})`,
        backgroundRepeat: "repeat",
        backgroundPosition: "center center",
        backgroundSize: "40%",
        backgroundAttachment: "fixed",
      }}
    />

    <div className="relative z-20  py-10 flex flex-col items-center justify-center h-full px-4 text-white  md:space-y-12">
      {/* --- Título + alas --- */}
      <div className="relative inline-block px-6 overflow-visible">
        {/* Título principal */}
        <h1
          className="
      mx-4 md:mx-12
      text-center
      font-CamilaFont
      font-extrabold
      leading-snug
      text-3xl sm:text-4xl md:text-5xl
      max-w-xs sm:max-w-sm md:max-w-md
      bg-gradient-to-r from-yellow-200 via-white to-yellow-100 
      bg-clip-text text-transparent
      drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]
    "
        >
          Happy
        </h1>

        <h1
          className="
      mx-4 md:mx-12
      text-center
      font-CamilaFont
      font-extrabold
      leading-snug
      text-3xl sm:text-4xl md:text-5xl
      max-w-xs sm:max-w-sm md:max-w-md
      bg-gradient-to-r from-yellow-200 via-white to-yellow-100 
      bg-clip-text text-transparent
      drop-shadow-[0_2px_6px_rgba(0,0,0,0.35)]
    "
        >
          Columbus Day!
        </h1>
      </div>

      <h3
        className="
    text-center
    font-ArialBold
    leading-snug
    text-xl sm:text-2xl md:text-2xl lg:text-3xl
    max-w-md
    my-4 md:my-0
  "
      >
        Celebrate Columbus Day with{" "}
        <span
          className="
      relative
      px-3 py-1
      text-sapphire-900
      font-extrabold
      bg-gradient-to-r from-yellow-300 via-yellow-200 to-yellow-100
      rounded-lg
      shadow-md
      inline-block
      transform transition-transform duration-200 hover:scale-105
    "
        >
          Warm Nox Cookies!
        </span>
      </h3>

      {/* Imágenes y signo “+” */}
      <div className="flex flex-col md:flex-row items-center justify-center sm:my-4 md:my-0  md:gap-x-24">
        {/* Cookie con glow */}
        <div className="relative ">
          <div className="absolute inset-0 bg-[#fffce9] opacity-30 rounded-full filter blur-3xl" />
          <img
            src={cookie}
            alt="cookie"
            className="relative w-44  md:w-60 lg:w-[280px] h-auto"
          />
          <h3 className="font-ArialBold drop-shadow-md text-xl md:text-2xl items-center justify-center text-center ">
            Cookie
          </h3>
        </div>

        {/* Símbolo + */}
        <div className="text-white">
          <span className="font-ArialBold text-center text-2xl sm:text-2xl md:text-8xl">
            +
          </span>
        </div>

        {/* Ice cream con glow */}
        <div className="relative ">
          <div className="absolute inset-0 bg-[#fffce9] opacity-30 rounded-full filter blur-3xl" />
          <img
            src={IceCream}
            alt="ice cream"
            className="relative w-44  md:w-64 lg:w-[280px] h-auto"
          />
          <h3 className="font-ArialBold drop-shadow-md text-xl md:text-2xl items-center justify-center text-center ">
            Ice Cream
          </h3>
        </div>
      </div>
    </div>
  </section>
);
