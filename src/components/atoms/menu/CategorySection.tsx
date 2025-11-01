import React from "react";
import { motion } from "framer-motion";
import { PiStarFourFill } from "react-icons/pi";
import DessertCard from "./DessertCard";

const leftStars = [
  { size: "text-xs", top: "7%", left: "45" },
  { size: "text-xl", top: "5%", left: "5" },
  { size: "text-lg", top: "40%", left: "25" },
  { size: "text-xl", top: "75%", left: "7" },
];
const rightStars = [
  { size: "text-xl", top: "10%", right: "10" },
  { size: "text-2xl", top: "35%", right: "25" },
  { size: "text-xs hidden  lg:block", top: "10%", right: "105" },
  { size: "text-sm ", top: "80%", right: "12" },
  { size: "text-xs hidden  lg:block", top: "76%", right: "40" },
  { size: "text-lg hidden  lg:block", top: "50%", right: "90" },
  { size: "text-xl hidden  lg:block", top: "7%", right: "60" },
  { size: "text-xs hidden  lg:block", top: "35%", right: "75" },
  { size: "text-xl hidden  lg:block", top: "76%", right: "65" },
];

interface Product {
  id: string;
  name: string;
  description?: string;
  price: number;
  salePrice?: number;
  hasRequiredOptions?: boolean;
  imageLeft: { url: string };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  imageRight?: any;
}

interface Category {
  category: string;
  shortDescription?: string;
  longDescription?: string;
  items: Product[];
}

interface Props {
  id: string; // slug
  cat: Category;
  onItemClick: (category: string, productId: string) => void;
}

export const CategorySection: React.FC<Props> = ({ id, cat, onItemClick }) => {
  return (
    <motion.div
      id={id}
      className="scroll-mt-[120px] flex flex-col 
      items-center will-change-transform"
      initial={{ opacity: 1, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      viewport={{ once: true, amount: 0, margin: "-120px 0px -10% 0px" }}
    >
      <div className="relative w-full pl-12 pr-12 px-4 py-1 md:py-4 bg-[#3f51b5] rounded-md shadow-lg flex flex-col md:flex-row items-center justify-between md:gap-4">
        {leftStars.map((star, i) => (
          <PiStarFourFill
            key={`l${i}`}
            className={`${star.size} text-white absolute`}
            style={{ top: star.top, left: star.left }}
          />
        ))}

        <motion.div
          className="md:border-r-2 border-white pr-6 md:pr-10 text-center"
          initial={{ opacity: 1, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          viewport={{ once: true, amount: 0, margin: "-120px 0px -10% 0px" }}
        >
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-ArialBold text-mustard-yellow-400">
            {cat.category}
          </h2>
        </motion.div>

        <div className="flex flex-col text-center md:text-left md:pl-6 flex-1">
          {cat.shortDescription && (
            <motion.p
              className="text-base md:text-lg lg:text-xl font-ArialBold text-white"
              initial={{ opacity: 1, y: 8 }}
              style={{ textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)" }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.2 }}
              viewport={{
                once: true,
                amount: 0,
                margin: "-120px 0px -10% 0px",
              }}
            >
              {cat.shortDescription}
            </motion.p>
          )}
          {cat.longDescription && (
            <motion.p
              className="text-xs md:text-sm lg:text-base font-ArialRegular text-white mt-1"
              initial={{ opacity: 1, y: 8 }}
              style={{ textShadow: "2px 2px 4px rgba(0, 0, 0, 0.5)" }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut", delay: 0.3 }}
              viewport={{
                once: true,
                amount: 0,
                margin: "-120px 0px -10% 0px",
              }}
            >
              {cat.longDescription}
            </motion.p>
          )}
        </div>

        {rightStars.map((star, i) => (
          <PiStarFourFill
            key={`r${i}`}
            className={`${star.size} flex text-white absolute`}
            style={{ top: star.top, right: star.right }}
          />
        ))}
      </div>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3
         my-8 gap-6 justify-items-center will-change-transform"
        initial={{ opacity: 1, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut", delay: 0.3 }}
        viewport={{ once: true, amount: 0, margin: "-120px 0px -10% 0px" }}
      >
        {cat.items.map((product) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 1, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            viewport={{ once: true, amount: 0, margin: "-120px 0px -10% 0px" }}
          >
            <DessertCard
              name={product.name}
              description={product.description}
              imageLeft={product.imageLeft.url}
              hasRequiredOptions={product.hasRequiredOptions}
              salePrice={product?.salePrice || product.price}
              imageRight={product.imageRight}
              price={product.price || product.salePrice}
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              //@ts-ignore
              product={product}
              onAdd={() => onItemClick(cat.category, product.id)}
            />
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};
