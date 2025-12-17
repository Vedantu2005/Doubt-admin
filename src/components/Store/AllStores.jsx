import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../firebase";
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";

const AllStores = () => {
  const [stores, setStores] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredStores, setFilteredStores] = useState([]);
  const navigate = useNavigate();

  // Fetch stores
  const fetchStores = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "stores"));
      const storesList = querySnapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setStores(storesList);
      setFilteredStores(storesList);
    } catch (error) {
      console.error("Error fetching stores: ", error);
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  // Delete store
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this store?")) return;

    try {
      await deleteDoc(doc(db, "stores", id));
      setStores((prev) => prev.filter((store) => store.id !== id));
      setFilteredStores((prev) => prev.filter((store) => store.id !== id));
      console.log("Store deleted successfully!");
    } catch (error) {
      console.error("Error deleting store: ", error);
    }
  };

  // Edit store
  const handleEdit = (id) => {
    navigate(`/stores/edit/${id}`);
  };

  // Search filter
  useEffect(() => {
    const term = searchTerm.toLowerCase();
    const filtered = stores.filter(
      (store) =>
        store.storeName?.toLowerCase().includes(term) ||
        store.ownerName?.toLowerCase().includes(term) ||
        store.city?.toLowerCase().includes(term)
    );
    setFilteredStores(filtered);
  }, [searchTerm, stores]);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white shadow rounded-lg p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-semibold">Stores</h1>
          <button
            onClick={() => navigate("/stores/add")}
            className="px-4 py-2 text-orange-500 border border-orange-500 font-medium text-sm"
          >
            Add Store
          </button>
        </div>

        {/* Search */}
        <div className="mb-4">
          <label className="block mb-1 font-medium text-gray-700">Search Stores</label>
          <input
            type="text"
            placeholder="Search by store name, owner, or city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="border border-gray-300 rounded px-3 py-2 w-full max-w-md"
          />
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 text-center">
              <tr>
                <th className="px-6 py-3 text-sm font-medium text-gray-500 uppercase">Store Name</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-500 uppercase">Owner</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-500 uppercase">Phone</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-500 uppercase">City</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-sm font-medium text-gray-500 uppercase">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 text-center">
              {filteredStores.length > 0 ? (
                filteredStores.map((store) => (
                  <tr key={store.id}>
                    <td className="px-6 py-4">{store.storeName || "N/A"}</td>
                    <td className="px-6 py-4">{store.ownerName || "N/A"}</td>
                    <td className="px-6 py-4">{store.email || "N/A"}</td>
                    <td className="px-6 py-4">{store.phone || "N/A"}</td>
                    <td className="px-6 py-4">{store.city || "N/A"}</td>
                    <td className="px-6 py-4">
                      {store.status ? (
                        <span className="text-green-600 font-semibold">Active</span>
                      ) : (
                        <span className="text-red-500 font-semibold">Inactive</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleEdit(store.id)}
                        className="text-orange-500 hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(store.id)}
                        className="text-red-600 ml-4 hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="7" className="py-6 text-gray-500">
                    No stores found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AllStores;
