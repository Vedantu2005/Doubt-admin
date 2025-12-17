import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { db } from "../../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

const EditStore = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // store ID from URL

  const [formData, setFormData] = useState({
    storeName: "",
    ownerName: "",
    email: "",
    phone: "",
    city: "",
    address: "",
    status: true,
  });

  const [loading, setLoading] = useState(false);
  const [loadingStore, setLoadingStore] = useState(true);

  // ✅ Fetch store data when editing
  useEffect(() => {
    const fetchStore = async () => {
      try {
        const docRef = doc(db, "stores", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setFormData(docSnap.data());
        } else {
          alert("Store not found!");
          navigate("/stores");
        }
      } catch (error) {
        console.error("Error fetching store:", error);
        alert("Failed to fetch store details");
      } finally {
        setLoadingStore(false);
      }
    };

    fetchStore();
  }, [id, navigate]);

  // ✅ Handle input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // ✅ Update store
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const docRef = doc(db, "stores", id);
      await updateDoc(docRef, formData);
      alert("Store updated successfully!");
      navigate("/stores/all");
    } catch (error) {
      console.error("Error updating store:", error);
      alert("Failed to update store");
    } finally {
      setLoading(false);
    }
  };

  if (loadingStore) {
    return (
      <div className="flex justify-center items-center h-screen text-gray-600">
        Loading store details...
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-100 min-h-screen flex justify-center">
      <div className="bg-white shadow-lg rounded-lg p-8 w-full max-w-2xl">
        <h1 className="text-2xl font-semibold mb-6 text-gray-800">
          Edit Store
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Store Name */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Store Name
            </label>
            <input
              type="text"
              name="storeName"
              value={formData.storeName}
              onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 focus:outline-none"
              required
            />
          </div>

          {/* Owner Name */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Owner Name
            </label>
            <input
              type="text"
              name="ownerName"
              value={formData.ownerName}
              onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 focus:outline-none"
              required
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 focus:outline-none"
              required
            />
          </div>

          {/* Phone */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Phone
            </label>
            <input
              type="text"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 focus:outline-none"
              required
            />
          </div>

          {/* City */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              City
            </label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
              className="w-full border border-gray-300 px-3 py-2 focus:outline-none"
            />
          </div>

          {/* Address */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">
              Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows="3"
              className="w-full border border-gray-300 px-3 py-2 focus:outline-none"
            ></textarea>
          </div>

          {/* Status */}
          <div className="flex items-center gap-3">
            <label className="block text-gray-700 font-medium">Active</label>
            <input
              type="checkbox"
              name="status"
              checked={formData.status}
              onChange={handleChange}
              className="w-5 h-5"
            />
          </div>

          {/* Submit Button */}
          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-2 bg-orange-500 text-white rounded hover:bg-orange-600"
            >
              {loading ? "Updating..." : "Update Store"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditStore;
