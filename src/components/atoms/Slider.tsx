//import ImageCoockie from "../../assets/desing/foto dulces .png";
import ImageCoockie from "../../assets/desing/dulces (2).png";
import Pattern from "../../assets/desing/pattern.png";

export const Slider = () => {
  return (
    <div className="bg-black lg:mt-6">
      <div
        className="relative flex md:flex-row items-start overflow-hidden
               min-h-[400px] md:min-h-[500px] w-full "
      >
        {/* Capa del patrón de fondo */}
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${Pattern})`,
            backgroundRepeat: "repeat",
            backgroundSize: "1200px",
            backgroundPosition: "center",
            filter: "grayscale(0.7) brightness(0.5)",
            opacity: 0.9,
          }}
        />

        {/* Capa semitransparente de color #15203a */}
        <div
          className="absolute inset-0 py-4 z-0"
          style={{
            backgroundColor: "#15203a",
            opacity: 0.9,
          }}
        />

        <section className="relative overflow-hidden flex w-full">
          <div className="flex flex-col md:flex-row items-center justify-between w-full">
            {/* Texto y botón */}
            <div
              className="
        relative
        -right-2
        w-full mb-8    
                  /* móvil: full-width encima del texto */
        md:absolute md:inset-y-0 
        md:right-0               
        md:w-1/2                 
        overflow-hidden
        z-10
        md:hidden
      "
            >
              <img
                src={ImageCoockie}
                alt="Galletas"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="w-full md:w-1/2  px-4 md:px-8  lg:px-16 order-2 md:order-1 text-center md:text-left">
              <h1 className="text-white text-3xl md:text-5xl lg:text-7xl font-CamilaFont leading-tight">
                Most popular at the bakery
              </h1>
              <h3 className="text-white text-lg md:text-xl lg:text-2xl font-ArialRegular leading-tight">
                Pick a warm, delicious 12-packs.
              </h3>
              <a
                href="/menu"
                className="mt-6 inline-block bg-sapphire-800 mb-6 hover:bg-sapphire-900 text-white px-10 py-2 rounded-full shadow-md transition"
              >
                <span className="uppercase font-ArialBold text-sm md:text-base">
                  Order Now
                </span>
              </a>
            </div>

            {/* Imagen */}
            <div className="w-full hidden md:flex md:w-1/2 order-1 md:order-2 relative -right-2   overflow-hidden  justify-end">
              <img
                src={ImageCoockie}
                alt="Galletas"
                loading="lazy"
                className="w-full h-auto max-w-lg  object-cover"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
