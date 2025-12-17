import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../firebase"; // ✅ adjust if needed
import { collection, addDoc } from "firebase/firestore";

const AddStoreForm = () => {
  const navigate = useNavigate();

  const [storeName, setStoreName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [country, setCountry] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [status, setStatus] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const storeData = {
        storeName,
        ownerName,
        email,
        phone,
        address,
        city,
        state,
        country,
        zipCode,
        status,
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, "stores"), storeData);

      alert("Store added successfully!");
      navigate("/stores/all");
    } catch (error) {
      console.error("Error adding store: ", error);
      alert("Failed to add store");
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white shadow p-6 mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold mb-6">Add Store</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6">

            {/* Store Name */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Store Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter Store Name"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                required
              />
            </div>

            {/* Owner Name */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Owner Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter Owner Name"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                required
              />
            </div>

            {/* Email */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Email
              </label>
              <input
                type="email"
                placeholder="Enter Email Address"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Phone */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Phone
              </label>
              <input
                type="text"
                placeholder="Enter Phone Number"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            {/* Address */}
            <div className="flex flex-row gap-4 items-start">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Address
              </label>
              <textarea
                placeholder="Enter Store Address"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>

            {/* City */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                City
              </label>
              <input
                type="text"
                placeholder="Enter City"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>

            {/* State */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                State
              </label>
              <input
                type="text"
                placeholder="Enter State"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={state}
                onChange={(e) => setState(e.target.value)}
              />
            </div>

            {/* Country */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Country
              </label>
              <input
                type="text"
                placeholder="Enter Country"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              />
            </div>

            {/* Zip Code */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                ZIP Code
              </label>
              <input
                type="text"
                placeholder="Enter ZIP Code"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
              />
            </div>

            {/* Status */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Status
              </label>
              <label className="relative inline-flex items-center cursor-pointer mt-1">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={status}
                  onChange={() => setStatus(!status)}
                />
                <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
              </label>
            </div>
          </div>

          {/* Submit Button */}
          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
            >
              Save Store
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddStoreForm;
