import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const categories = [
  { id: 1, name: "Baby Essentials", icon: "B" },
  { id: 2, name: "Bag Emporium", icon: "B" },
  { id: 3, name: "Bags", icon: "B" },
  { id: 4, name: "Books", icon: "B" },
  { id: 5, name: "Books", icon: "B" },
  { id: 6, name: "Books", icon: "B" },
];

const OrderCategories = () => {
  return (
    <div className="bg-white p-4 shadow mb-6">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Categories</h2>
        <div className="flex space-x-2">
          <button className="p-2 bg-gray-200 hover:bg-gray-300">
            <ChevronLeft size={20} />
          </button>
          <button className="p-2 bg-gray-200 hover:bg-gray-300">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      <div className="flex space-x-4 overflow-x-auto pb-2 scrollbar-hide">
        {categories.map((category) => (
          <div
            key={category.id}
            className="flex-shrink-0 w-32 h-32 flex flex-col items-center justify-center bg-gray-100 p-2 cursor-pointer hover:bg-gray-200"
          >
            <div className="w-16 h-16 bg-gray-300 flex items-center justify-center text-2xl font-bold text-gray-600 mb-2">
              {category.icon}
            </div>
            <span className="text-sm text-center font-medium">
              {category.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderCategories;
