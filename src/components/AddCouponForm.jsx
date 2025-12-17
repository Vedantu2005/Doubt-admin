import React, { useState } from "react";
import { Settings, Lock, Percent } from "lucide-react";

const AddCouponForm = () => {
  const [activeTab, setActiveTab] = useState("General");

  const renderTabContent = () => {
    if (activeTab === "General") {
      return (
        <div className="grid grid-cols-2 gap-6">
          <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
            <label className="block text-sm font-medium text-gray-700 w-42">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Enter Title"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
            />
          </div>
          <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
            <label className="block text-sm font-medium text-gray-700 w-42">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows="3"
              placeholder="Enter Description"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
            ></textarea>
          </div>
          <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
            <label className="block text-sm font-medium text-gray-700 w-42">
              Code <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              placeholder="Enter Code"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
            />
          </div>
          <div className="flex flex-row gap-4 items-center justify-center col-span-2">
            <label className="block text-sm font-medium text-gray-700 w-42">
              Type <span className="text-red-500">*</span>
            </label>
            <select className="bg-gray-100 mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none">
              <option>Select</option>
              <option>Percentage</option>
              <option>Fixed Amount</option>
            </select>
          </div>
          <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
            <label className="block text-sm font-medium text-gray-700 w-42">
              Amount <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 flex shadow-sm w-full">
              <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                $
              </span>
              <input
                type="text"
                placeholder="Enter Amount"
                className="flex-1 block w-full px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none"
              />
            </div>
          </div>
          <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
            <label className="text-sm font-medium text-gray-700 w-42">
              Is Expired
            </label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors"></div>
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
            </label>
          </div>
          <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
            <label className="text-sm font-medium text-gray-700 w-42">
              Is First Order
            </label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors"></div>
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
            </label>
          </div>
          <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
            <label className="text-sm font-medium text-gray-700 w-42">
              Status
            </label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" defaultChecked />
              <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors"></div>
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
            </label>
          </div>
        </div>
      );
    } else if (activeTab === "Restriction") {
      return (
        <div className="grid grid-cols-2 gap-6">
          <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
            <label className="text-sm font-medium text-gray-700 w-42">
              Apply To All Products
            </label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors"></div>
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
            </label>
          </div>
          <div className="flex flex-row gap-4 items-center justify-center col-span-2">
            <label className="block text-sm font-medium text-gray-700 w-42">
              Products <span className="text-red-500">*</span>
            </label>
            <select className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none">
              <option>Select</option>
            </select>
          </div>
          <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
            <label className="block text-sm font-medium text-gray-700 w-42">
              Minimum Spend <span className="text-red-500">*</span>
            </label>
            <div className="mt-1 flex flex-col gap-1 w-full">
              <div className="flex shadow-sm w-full">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500 text-sm">
                  $
                </span>
                <input
                  type="text"
                  placeholder="Enter Minimum Spend"
                  className="flex-1 block w-full px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none"
                />
              </div>
              <p className="text-sm text-gray-500 italic">
                *Define the minimum order value needed to utilize the coupon.
              </p>
            </div>
          </div>
        </div>
      );
    } else if (activeTab === "Usage") {
      return (
        <div className="grid grid-cols-2 gap-6">
          <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
            <label className="text-sm font-medium text-gray-700 w-42">
              Is Unlimited
            </label>
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" className="sr-only peer" />
              <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors"></div>
              <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
            </label>
          </div>
          <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
            <label className="block text-sm font-medium text-gray-700 w-42">
              Usage Per Coupon
            </label>
            <div className="flex flex-col gap-1 w-full">
              <input
                type="text"
                placeholder="Enter Value"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              />
              <p className="text-sm text-gray-500 italic">
                *Specify the maximum number of times a single coupon can be
                utilized.
              </p>
            </div>
          </div>
          <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
            <label className="block text-sm font-medium text-gray-700 w-42">
              Usage Per Customer
            </label>
            <div className="flex flex-col gap-1 w-full">
              <input
                type="text"
                placeholder="Enter Value"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              />
              <p className="text-sm text-gray-500 italic">
                *Specify the maximum number of times a single customer can
                utilize the coupon.
              </p>
            </div>
          </div>
        </div>
      );
    }
    return <div className="p-6">Content for {activeTab}</div>;
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-semibold mb-6">Create Coupons</h1>
      <div className="flex bg-white rounded-lg shadow">
        <div className="w-64 border-r border-gray-200 p-4">
          <nav className="space-y-1">
            <button
              onClick={() => setActiveTab("General")}
              className={`w-full flex items-center px-4 py-2 text-left cursor-pointer ${
                activeTab === "General"
                  ? "text-orange-600 bg-orange-100 font-medium"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Settings className="mr-3" size={20} />
              General
            </button>
            <button
              onClick={() => setActiveTab("Restriction")}
              className={`w-full flex items-center px-4 py-2 text-left cursor-pointer ${
                activeTab === "Restriction"
                  ? "text-orange-600 bg-orange-100 font-medium"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Lock className="mr-3" size={20} />
              Restriction
            </button>
            <button
              onClick={() => setActiveTab("Usage")}
              className={`w-full flex items-center px-4 py-2 text-left cursor-pointer ${
                activeTab === "Usage"
                  ? "text-orange-600 bg-orange-100 font-medium"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              <Percent className="mr-3" size={20} />
              Usage
            </button>
          </nav>
        </div>
        <div className="flex-1 p-6">{renderTabContent()}</div>
      </div>
      <div className="mt-6 flex justify-end space-x-4">
        <button className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 cursor-pointer">
          Save
        </button>
      </div>
    </div>
  );
};

export default AddCouponForm;
