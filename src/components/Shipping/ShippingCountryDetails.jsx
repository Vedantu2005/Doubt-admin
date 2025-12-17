// src/pages/ShippingCountryDetails.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Plus, X, Edit, Trash2 } from "lucide-react";
import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  updateDoc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "../../firebase"; // ✅ Firestore init

const ShippingCountryDetails = () => {
  const navigate = useNavigate();
  const { countryName } = useParams();

  const [showModal, setShowModal] = useState(false);
  const [shippingRules, setShippingRules] = useState([]);
  const [loading, setLoading] = useState(true);

  const [newRule, setNewRule] = useState({
    name: "",
    ruleType: "",
    minimum: "",
    maximum: "",
    shippingType: "",
    amount: "",
  });

  const [editRuleId, setEditRuleId] = useState(null); // ✅ track editing rule

  // ✅ Firestore path: shippingCountries/{countryName}/rules
  const rulesRef = collection(db, "shippingCountries", countryName, "rules");

  // 🔥 Real-time snapshot listener
  useEffect(() => {
    const unsubscribe = onSnapshot(rulesRef, (snapshot) => {
      const rulesData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setShippingRules(rulesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [countryName]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewRule((prev) => ({ ...prev, [name]: value }));
  };

  // ✅ Add or Update Rule
  const handleSubmitRule = async (e) => {
    e.preventDefault();
    try {
      if (editRuleId) {
        // Update existing rule
        const ruleRef = doc(
          db,
          "shippingCountries",
          countryName,
          "rules",
          editRuleId
        );
        await updateDoc(ruleRef, newRule);
      } else {
        // Add new rule
        await addDoc(rulesRef, newRule);
      }

      // Reset form
      setNewRule({
        name: "",
        ruleType: "",
        minimum: "",
        maximum: "",
        shippingType: "",
        amount: "",
      });
      setEditRuleId(null);
      setShowModal(false);
    } catch (err) {
      console.error("Error saving rule:", err);
    }
  };

  // ✅ Edit Rule (open modal with pre-filled data)
  const handleEditRule = (rule) => {
    setNewRule(rule);
    setEditRuleId(rule.id);
    setShowModal(true);
  };

  // ✅ Delete Rule
  const handleDeleteRule = async (id) => {
    try {
      await deleteDoc(doc(db, "shippingCountries", countryName, "rules", id));
    } catch (err) {
      console.error("Error deleting rule:", err);
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white max-w-4xl mx-auto shadow p-6">
        {/* Top Row */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-semibold">{countryName}</h1>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/shipping")}
              className="px-4 py-2 text-gray-700 border border-gray-300 cursor-pointer font-medium text-sm flex items-center space-x-2"
            >
              <ArrowLeft size={16} />
              <span>Back</span>
            </button>
            <button
              onClick={() => setShowModal(true)}
              className="px-4 py-2 text-orange-500 border border-orange-500 hover:text-white hover:bg-orange-500 cursor-pointer font-medium text-sm flex items-center space-x-2"
            >
              <Plus size={16} />
              <span>Add Shipping Rule</span>
            </button>
          </div>
        </div>

        {/* Shipping Rules Table */}
        {loading ? (
          <div className="flex items-center justify-center h-48 text-gray-500 text-lg">
            Loading...
          </div>
        ) : shippingRules.length === 0 ? (
          <div className="flex items-center justify-center h-48 text-gray-500 text-lg">
            No Data Found
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50 text-center">
                <tr>
                  <th className="px-6 py-3 text-base font-medium text-gray-500">
                    Name
                  </th>
                  <th className="px-6 py-3 text-base font-medium text-gray-500">
                    Rule Type
                  </th>
                  <th className="px-6 py-3 text-base font-medium text-gray-500">
                    Minimum
                  </th>
                  <th className="px-6 py-3 text-base font-medium text-gray-500">
                    Maximum
                  </th>
                  <th className="px-6 py-3 text-base font-medium text-gray-500">
                    Shipping Type
                  </th>
                  <th className="px-6 py-3 text-base font-medium text-gray-500">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-base font-medium text-gray-500">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200 text-center">
                {shippingRules.map((rule) => (
                  <tr key={rule.id}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {rule.name}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {rule.ruleType}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {rule.minimum}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {rule.maximum}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {rule.shippingType}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {rule.amount}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-center">
                      <div className="flex items-center justify-center space-x-2">
                        <Edit
                          size={18}
                          className="text-gray-500 cursor-pointer"
                          onClick={() => handleEditRule(rule)}
                        />
                        <Trash2
                          size={18}
                          className="text-red-500 cursor-pointer"
                          onClick={() => handleDeleteRule(rule.id)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 shadow-lg w-full max-w-xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-semibold">
                {editRuleId ? "Edit Shipping Rule" : "Add Shipping Rule"}
              </h2>
              <X
                size={24}
                className="cursor-pointer text-gray-500"
                onClick={() => {
                  setShowModal(false);
                  setEditRuleId(null);
                  setNewRule({
                    name: "",
                    ruleType: "",
                    minimum: "",
                    maximum: "",
                    shippingType: "",
                    amount: "",
                  });
                }}
              />
            </div>
            <form onSubmit={handleSubmitRule}>
              {/* Name */}
              <div className="flex items-center mb-4">
                <label className="w-1/3 text-gray-700 text-sm font-bold mr-2">
                  Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={newRule.name}
                  onChange={handleInputChange}
                  className="shadow border rounded w-2/3 py-2 px-3 text-gray-700"
                  placeholder="Enter Name"
                  required
                />
              </div>

              {/* Rule Type */}
              <div className="flex items-center mb-4">
                <label className="w-1/3 text-gray-700 text-sm font-bold mr-2">
                  Rule Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="ruleType"
                  value={newRule.ruleType}
                  onChange={handleInputChange}
                  className="shadow border rounded w-2/3 py-2 px-3 text-gray-700"
                  required
                >
                  <option value="">Select</option>
                  <option value="Weight Based">Weight Based</option>
                  <option value="Price Based">Price Based</option>
                </select>
              </div>

              {/* Minimum */}
              <div className="flex items-center mb-4">
                <label className="w-1/3 text-gray-700 text-sm font-bold mr-2">
                  Minimum <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="minimum"
                  value={newRule.minimum}
                  onChange={handleInputChange}
                  className="shadow border rounded w-2/3 py-2 px-3 text-gray-700"
                  placeholder="Enter Min Value"
                  required
                />
              </div>

              {/* Maximum */}
              <div className="flex items-center mb-4">
                <label className="w-1/3 text-gray-700 text-sm font-bold mr-2">
                  Maximum <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="maximum"
                  value={newRule.maximum}
                  onChange={handleInputChange}
                  className="shadow border rounded w-2/3 py-2 px-3 text-gray-700"
                  placeholder="Enter Max Value"
                  required
                />
              </div>

              {/* Shipping Type */}
              <div className="flex items-center mb-4">
                <label className="w-1/3 text-gray-700 text-sm font-bold mr-2">
                  Shipping Type <span className="text-red-500">*</span>
                </label>
                <select
                  name="shippingType"
                  value={newRule.shippingType}
                  onChange={handleInputChange}
                  className="shadow border rounded w-2/3 py-2 px-3 text-gray-700"
                  required
                >
                  <option value="">Select</option>
                  <option value="Standard Delivery">Standard Delivery</option>
                  <option value="Express Delivery">Express Delivery</option>
                  <option value="Flat Rate">Flat Rate</option>
                  <option value="Percentage">Percentage</option>
                </select>
              </div>

              {/* Amount */}
              <div className="flex items-center mb-6">
                <label className="w-1/3 text-gray-700 text-sm font-bold mr-2">
                  Amount <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  name="amount"
                  value={newRule.amount}
                  onChange={handleInputChange}
                  className="shadow border rounded w-2/3 py-2 px-3 text-gray-700"
                  placeholder="Enter Amount"
                  required
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setEditRuleId(null);
                    setNewRule({
                      name: "",
                      ruleType: "",
                      minimum: "",
                      maximum: "",
                      shippingType: "",
                      amount: "",
                    });
                  }}
                  className="px-4 py-2 border border-orange-500 text-orange-500 hover:bg-orange-50 mr-2 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
                >
                  {editRuleId ? "Update" : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShippingCountryDetails;
