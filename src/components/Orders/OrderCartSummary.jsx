import React from "react";
import { Plus, Minus } from "lucide-react";

const cartItems = [
  {
    id: 1,
    image: "/productimage/p1.png",
    name: "Gym Coords Set",
    price: 15.00,
    quantity: 1,
  },
];

const OrderCartSummary = () => {
  return (
    <div className="bg-white p-4 shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Cart</h2>
      <div className="overflow-y-auto custom-scrollbar pr-2 space-y-4 mb-6">
        {cartItems.map((item) => (
          <div key={item.id} className="flex items-center space-x-4">
            <img
              src={item.image}
              alt={item.name}
              className="w-16 h-16 object-cover"
            />
            <div className="flex-1">
              <h3 className="text-sm font-medium text-gray-800">
                {item.name}
              </h3>
              <p className="text-sm text-gray-500">${item.price.toFixed(2)}</p>
            </div>
            <div className="flex items-center border border-gray-300">
              <button className="p-1 text-gray-600 hover:bg-gray-100">
                <Minus size={16} />
              </button>
              <span className="px-3 text-sm font-medium">
                {item.quantity}
              </span>
              <button className="p-1 text-gray-600 hover:bg-gray-100">
                <Plus size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default OrderCartSummary;
