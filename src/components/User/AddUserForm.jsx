import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../firebase"; // Adjust path if needed
import { collection, addDoc } from "firebase/firestore";

const AddUserForm = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState(true);
  const [code, setCode] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match!");
      return;
    }

    try {
      const userData = {
        name,
        email,
        phone,
        role,
        code,
        status,
        password,
        createdAt: new Date().toISOString(),
      };

      await addDoc(collection(db, "admin_user"), userData);

      console.log("User added successfully");
      navigate("/users/all");
    } catch (error) {
      console.error("Error adding user: ", error);
      alert("Failed to add user");
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white shadow p-6 mx-auto max-w-3xl">
        <h1 className="text-2xl font-semibold mb-6">Add User</h1>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 gap-6 max-w-3xl mx-auto">

            {/* Code */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Code <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                placeholder="Enter Admin Code"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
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
                Phone <span className="text-red-500">*</span>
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
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                placeholder="Enter Password"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Confirm Password */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Confirm Password <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                placeholder="Enter Confirm Password"
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>

            {/* Role */}
            <div className="flex flex-row gap-4 items-center">
              <label className="block text-sm font-medium text-gray-700 w-40">
                Role <span className="text-red-500">*</span>
              </label>
              <select
                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none cursor-pointer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                required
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
                <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors"></div>
                <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
              </label>
            </div>
          </div>

          <div className="mt-6 flex justify-end mx-auto max-w-3xl">
            <button
              type="submit"
              className="px-6 py-2 bg-orange-500 text-white hover:bg-orange-600 cursor-pointer"
            >
              Save User
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddUserForm;
