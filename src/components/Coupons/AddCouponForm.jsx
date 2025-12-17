import React, { useState, useEffect } from "react";
import { Settings, Lock, Percent } from "lucide-react";
import { collection, addDoc, getDocs, Timestamp } from "firebase/firestore";
import { db } from "../../firebase";
import { useNavigate } from "react-router-dom";

const AddCouponForm = () => {
  const [activeTab, setActiveTab] = useState("General");
  const [saving, setSaving] = useState(false);
  const [productsList, setProductsList] = useState([]);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    code: "",
    type: "",
    amount: "",
    expireAt: "", // ✅ added field for Expire Date
    isExpired: false,
    isFirstOrder: false,
    status: true,
    applyToAll: false,
    products: "",
    minSpend: "",
    isUnlimited: false,
    usagePerCoupon: "",
    usagePerCustomer: "",
  });

  // Fetch products from Firebase
  useEffect(() => {
    const fetchProducts = async () => {
      const productsSnapshot = await getDocs(collection(db, "yralfoods"));
      const products = productsSnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setProductsList(products);
    };
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await addDoc(collection(db, "coupons"), {
        ...formData,
        createdAt: Timestamp.now(),
        expireAt: formData.expireAt
          ? Timestamp.fromDate(new Date(formData.expireAt)) // ✅ store as Firestore Timestamp
          : null,
      });
      alert("Coupon saved successfully!");
      navigate("/coupons");
    } catch (error) {
      console.error("Error saving coupon:", error);
      alert("Failed to save coupon.");
    }
    setSaving(false);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "General":
        return (
          <div className="grid grid-cols-2 gap-6">
            {/* Title */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
              <label className="block text-sm font-medium text-gray-700 w-42">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter Title"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              />
            </div>

            {/* Description */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
              <label className="block text-sm font-medium text-gray-700 w-42">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows="3"
                placeholder="Enter Description"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              />
            </div>

            {/* Code */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
              <label className="block text-sm font-medium text-gray-700 w-42">
                Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="Enter Code"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              />
            </div>

            {/* Type */}
            <div className="flex flex-row gap-4 items-center justify-center col-span-2">
              <label className="block text-sm font-medium text-gray-700 w-42">
                Type <span className="text-red-500">*</span>
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="bg-gray-100 mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              >
                <option value="">Select</option>
                <option value="Percentage">Percentage</option>
                <option value="Fixed Amount">Fixed Amount</option>
              </select>
            </div>

            {/* Amount */}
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
                  name="amount"
                  value={formData.amount}
                  onChange={handleChange}
                  placeholder="Enter Amount"
                  className="flex-1 block w-full px-3 py-2 border border-gray-300 rounded-r-md focus:outline-none"
                />
              </div>
            </div>

            {/* ✅ Expire Date */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
              <label className="block text-sm font-medium text-gray-700 w-42">
                Expire Date <span className="text-red-500">*</span>
              </label>
              <input
                type="date"
                name="expireAt"
                value={formData.expireAt}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              />
            </div>

            {/* Is Expired */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
              <label className="text-sm font-medium text-gray-700 w-42">
                Is Expired
              </label>
              <input
                type="checkbox"
                name="isExpired"
                checked={formData.isExpired}
                onChange={handleChange}
                className="h-5 w-5"
              />
            </div>

            {/* Is First Order */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
              <label className="text-sm font-medium text-gray-700 w-42">
                Is First Order
              </label>
              <input
                type="checkbox"
                name="isFirstOrder"
                checked={formData.isFirstOrder}
                onChange={handleChange}
                className="h-5 w-5"
              />
            </div>

            {/* Status */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
              <label className="text-sm font-medium text-gray-700 w-42">
                Status
              </label>
              <input
                type="checkbox"
                name="status"
                checked={formData.status}
                onChange={handleChange}
                className="h-5 w-5"
              />
            </div>
          </div>
        );

      case "Restriction":
        return (
          <div className="grid grid-cols-2 gap-6">
            {/* Apply to All Products */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
              <label className="text-sm font-medium text-gray-700 w-42">
                Apply To All Products
              </label>
              <input
                type="checkbox"
                name="applyToAll"
                checked={formData.applyToAll}
                onChange={handleChange}
                className="h-5 w-5"
              />
            </div>

            {/* Products */}
            <div className="flex flex-row gap-4 items-center justify-center col-span-2">
              <label className="block text-sm font-medium text-gray-700 w-42">
                Products <span className="text-red-500">*</span>
              </label>
              <select
                name="products"
                value={formData.products}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              >
                <option value="">Select</option>
                {productsList.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name || product.title || product.id}
                  </option>
                ))}
              </select>
            </div>

            {/* Minimum Spend */}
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
                    name="minSpend"
                    value={formData.minSpend}
                    onChange={handleChange}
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

      case "Usage":
        return (
          <div className="grid grid-cols-2 gap-6">
            {/* Is Unlimited */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-start">
              <label className="text-sm font-medium text-gray-700 w-42">
                Is Unlimited
              </label>
              <input
                type="checkbox"
                name="isUnlimited"
                checked={formData.isUnlimited}
                onChange={handleChange}
                className="h-5 w-5"
              />
            </div>

            {/* Usage Per Coupon */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
              <label className="block text-sm font-medium text-gray-700 w-42">
                Usage Per Coupon
              </label>
              <input
                type="text"
                name="usagePerCoupon"
                value={formData.usagePerCoupon}
                onChange={handleChange}
                placeholder="Enter Value"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              />
            </div>

            {/* Usage Per Customer */}
            <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
              <label className="block text-sm font-medium text-gray-700 w-42">
                Usage Per Customer
              </label>
              <input
                type="text"
                name="usagePerCustomer"
                value={formData.usagePerCustomer}
                onChange={handleChange}
                placeholder="Enter Value"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
              />
            </div>
          </div>
        );

      default:
        return <div className="p-6">Content for {activeTab}</div>;
    }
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
        <button
          onClick={handleSave}
          className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </div>
  );
};

export default AddCouponForm;
