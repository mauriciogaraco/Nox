import RestaurantMap from "@/components/atoms/home/RestaurantMap";
import React, { useState } from "react";
import { FaRegCalendarDays } from "react-icons/fa6";
import { IoPhonePortraitOutline } from "react-icons/io5";
import { LuMapPin } from "react-icons/lu";
import { TfiEmail } from "react-icons/tfi";

const faqs = [
  {
    question: "Do I have to pay for return shipping?",
    answer:
      "No. We provide free return shipping on all domestic orders. Just print the pre-paid label included in your original shipment and drop the package at any carrier location.",
  },
  {
    question: "Are there any items that cannot be returned?",
    answer:
      "Yes. For hygiene and safety reasons we cannot accept returns on perishable goods, gift cards, or any item marked “Final Sale.” All other products can be returned within 30 days of delivery.",
  },

  {
    question: "Can I use multiple payment methods for a single order?",
    answer:
      "Currently we only support one payment method per order. If you’d like to split payment, you can place two separate orders and use a different method on each.",
  },
  {
    question: "When will my credit card be charged for my order?",
    answer:
      "Your credit card is authorized at the time you place the order, but the actual charge posts when your order ships. You’ll receive a shipping confirmation email with the exact date and amount.",
  },
];
export const ContactusPage = () => {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? -1 : index);
  };

  return (
    <div>
      <div className="flex items-center justify-center flex-col p-6 py-24 bg-sapphire-950">
        <h3 className="text-white text-lg font-semibold uppercase tracking-wide">
          Get in Touch
        </h3>
        <h1 className="text-white font-bold text-5xl my-4">Contact Us</h1>
        <p className=" font-medium text-center max-w-xl">
          Got questions, feedback, or just want to say hello? We're all ears!
          Get in touch with our friendly team and we'll be happy to assist you
          in any way we can.
        </p>
      </div>

      {/* Sección de Información de Contacto con animación al hacer scroll */}
      <div
        id="info"
        className="my-12 flex flex-wrap text-sapphire-900 p-4 items-center justify-evenly"
      >
        <a
          href="https://www.google.com/maps/search/?api=1&query=422+E+Campbell+Ave,+Campbell,+CA+95008"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col m-2 justify-center items-center"
        >
          <LuMapPin size={50} className="mb-4" />
          <h1 className="font-ArialBold text-xl">Address</h1>
          <h3 className="font-ArialBold text-sm text-gray-500">
            422 E Campbell Ave, Campbell, CA 95008
          </h3>
        </a>
        <a
          className="flex flex-col m-2 justify-center items-center"
          href="tel:+16692739216"
        >
          <IoPhonePortraitOutline size={50} className="mb-4" />
          <h1 className="font-ArialBold text-xl">Phone Number</h1>
          <h3 className="font-ArialBold text-sm text-gray-500">
            (669) 273-9216
          </h3>
        </a>
        <a
          className="flex flex-col m-2 justify-center items-center"
          href="mailto:info@noxcookiebar.com"
        >
          <TfiEmail size={50} className="mb-4" />
          <h1 className="font-ArialBold text-xl">E-mail Address</h1>
          <h3 className="font-ArialBold text-sm text-gray-500">
            info@noxcookiebar.com
          </h3>
        </a>
        <a
          href="https://www.google.com/maps/search/?api=1&query=422+E+Campbell+Ave,+Campbell,+CA+95008"
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col m-2 justify-center items-center"
        >
          <FaRegCalendarDays size={50} className="mb-4" />
          <h1 className="font-ArialBold text-xl">Business Hours</h1>
          <h3 className="font-ArialBold text-sm text-gray-500">
            Mon - Sun / 11:30AM - 11:00PM
          </h3>
        </a>
      </div>
      {/* Sección de Formulario y FAQ con animación al hacer scroll */}
      <div className="p-4 mt-8 flex flex-col md:flex-row justify-around">
        {/* Preguntas Frecuentes */}
        <div className="w-full lg:pb-24 md:w-6/12 p-6" id="faq">
          <h2 className="text-2xl text-sapphire-950 font-bold mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-4 flex flex-wrap items-center justify-evenl">
            {faqs.map((faq, index) => (
              <div key={index} className="border rounded-lg overflow-hidden">
                <button
                  className="w-full flex justify-between items-center p-4 bg-sapphire-900 hover:bg-sapphire-800 transition cursor-pointer"
                  onClick={() => toggleAccordion(index)}
                >
                  <span className="text-left font-medium text-white">
                    {faq.question}
                  </span>
                </button>
                <div className="overflow-hidden">
                  <div className="p-4 text-gray-700 text-sm">{faq.answer}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div id="map" className="w-full mt-10 scroll-mt-[120px]">
        <RestaurantMap />
      </div>
    </div>
  );
};
