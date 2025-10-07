import React from "react";
import { MdAddPhotoAlternate } from "react-icons/md";
interface Prop {
  onAdd: () => void;
}
export const ButtonAdd = ({ onAdd }: Prop) => {
  return (
    <div className="flex justify-between m-10 items-center  mb-6">
      <h1 className="text-3xl font-bold">Uploads</h1>
      <button
        onClick={onAdd}
        className="bg-yellow-400 flex justify-center items-center hover:bg-yellow-500 text-xl text-black font-bold py-2 px-6 rounded transition"
      >
        <MdAddPhotoAlternate className="mr-2" /> Add
      </button>
    </div>
  );
};
