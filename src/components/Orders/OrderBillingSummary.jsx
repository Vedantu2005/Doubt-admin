import React from "react";

const OrderBillingSummary = () => {
  return (
    <div className="bg-white p-4 shadow-sm">
      <h2 className="text-xl font-semibold mb-4">Billing Summary</h2>
      <div className="space-y-2">
        <div className="flex justify-between">
          <span className="text-gray-700">Subtotal</span>
          <span className="font-medium">$15.00</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">Shipping</span>
          <span className="font-medium">Cost at checkout</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-700">Tax</span>
          <span className="font-medium">Cost at checkout</span>
        </div>
        <div className="border-t border-gray-200 pt-2 mt-2 flex justify-between items-center">
          <span className="text-lg font-bold">Total</span>
          <span className="text-lg font-bold text-orange-500">$15.00</span>
        </div>
      </div>
      <button className="mt-6 w-full bg-orange-500 text-white py-3 text-lg font-semibold cursor-pointer">
        Proceed To Checkout
      </button>
    </div>
  );
};

export default OrderBillingSummary;
