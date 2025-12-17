import React from "react";
import OrderCategories from "./OrderCategories";
import OrderProductListing from "./OrderProductListing";
import OrderCartSummary from "./OrderCartSummary";
import OrderBillingSummary from "./OrderBillingSummary";

const CreateOrder = () => {
  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-semibold mb-6">Create Order</h1>
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
            <OrderCategories />
            <OrderProductListing />
        </div>

        <div className="lg:col-span-1 space-y-6">
          <OrderCartSummary />
          <OrderBillingSummary />
        </div>
      </div>
    </div>
  );
};

export default CreateOrder;
