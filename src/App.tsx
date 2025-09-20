import React, { useEffect } from "react";
import AppRouter from "./routes/AppRouter";
import Preloader from "./components/containers/Preloader";
import ImageCoockie from "../src/assets/desing/dulces (2).png";

import Pattern from "../src/assets/desing/pattern.png";

import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";

const pk = import.meta.env.VITE_Stripe_Public_Key;
const stripePromise = loadStripe(`${pk}`);

const Images = [Pattern, ImageCoockie];

const App: React.FC = () => {
  useEffect(() => {
    const id = setInterval(() => {
      const overlay = document.querySelector(
        "[data-radix-dialog-overlay]"
      ) as HTMLElement | null;
      if (overlay) {
        overlay.style.outline = "2px solid red";
        overlay.style.outlineOffset = "-2px";
      }
    }, 500);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="relative min-h-screen bg-black-night-950">
      {/* Contenido principal */}
      <div className="relative z-10">
        <Preloader imageSources={Images}>
          <Elements stripe={stripePromise}>
            <AppRouter />
          </Elements>
        </Preloader>
      </div>
    </div>
  );
};

export default App;
