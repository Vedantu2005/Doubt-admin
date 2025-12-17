import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { db } from "../../firebase";  // Adjust the import path if needed
import { doc, getDoc, updateDoc } from "firebase/firestore";

const EditUserForm = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Get user ID from route

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState(true);
  const [code, setCode] = useState("");
  const [password, setPassword] = useState(""); // NEW: password state

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUser() {
      try {
        const userRef = doc(db, "admin_user", id);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const data = userSnap.data();
          setName(data.name || "");
          setEmail(data.email || "");
          setPhone(data.phone || "");
          setRole(data.role || "");
          setStatus(data.status ?? true);
          setCode(data.code || "");
          setPassword(data.password || ""); // NEW: load password
        } else {
          console.log("No such user!");
        }
      } catch (error) {
        console.error("Error fetching user:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const userRef = doc(db, "admin_user", id);

      await updateDoc(userRef, {
        name,
        email,
        phone,
        role,
        status,
        code,
        password, // NEW: update password
      });

      console.log("User updated successfully");
      navigate("/users/all");
    } catch (error) {
      console.error("Error updating user:", error);
      alert("Failed to update user");
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white shadow p-6 mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold mb-6">Edit User</h1>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 max-w-3xl mx-auto">
            
            {/* Code */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Code
              </label>
              <input
                type="text"
                placeholder="Enter Code"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </div>

            {/* Name */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter Full Name"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            {/* Email */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Email <span className="text-red-500">*</span>
              </label>
              <input
                type="email"
                placeholder="Enter Email Address"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            {/* Phone */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Phone
              </label>
              <div className="flex w-full mt-1">
                <select className="border border-gray-300 px-3 py-2 focus:outline-none">
                  <option>+91</option>
                  <option>+1</option>
                  <option>+44</option>
                </select>
                <input
                  type="text"
                  placeholder="Enter Phone Number"
                  className="block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Password
              </label>
              <input
                type="password"
                placeholder="Enter New Password"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Role */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Role
              </label>
              <select
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none cursor-pointer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="">Select Role</option>
                <option value="admin">Admin</option>
                <option value="consumer">Consumer</option>
                <option value="vendor">Vendor</option>
              </select>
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
                <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors" />
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5" />
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end mx-auto max-w-3xl">
            <button
              type="submit"
              className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
            >
              Update User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditUserForm;
