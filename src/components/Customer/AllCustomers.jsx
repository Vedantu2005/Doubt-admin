import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, Trash2 } from "lucide-react";
import {
  collection,
  getDocs,
  doc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../../firebase";
import dayjs from "dayjs";

const Users = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ✅ Fetch users from Firestore
  useEffect(() => {
    const fetchUsers = async () => {
      setLoading(true);
      setError(null);
      try {
        const querySnapshot = await getDocs(collection(db, "users"));
        const userData = querySnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            name: data.username || "N/A",
            email: data.email || "N/A",
            phone: data.phone || "N/A",
            createdAt: data.createdAt
              ? dayjs(data.createdAt.toDate ? data.createdAt.toDate() : data.createdAt).format("DD-MM-YYYY HH:mm")
              : "-",
            status: data.status ?? true,
          };
        });
        setUsers(userData);
      } catch (error) {
        console.error("Error fetching users:", error);
        setError("Failed to load users.");
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  // ✅ Delete single user
  const handleDeleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    setLoading(true);
    try {
      await deleteDoc(doc(db, "users", id));
      setUsers(users.filter((user) => user.id !== id));
    } catch (error) {
      console.error("Error deleting user:", error);
      setError("Failed to delete user.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Toggle user active/inactive
  const handleToggleStatus = async (id) => {
    const user = users.find((u) => u.id === id);
    if (!user) return;
    const newStatus = !user.status;
    setLoading(true);
    try {
      await updateDoc(doc(db, "users", id), { status: newStatus });
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, status: newStatus } : u))
      );
    } catch (error) {
      console.error("Error updating user status:", error);
    } finally {
      setLoading(false);
    }
  };

  // ✅ Filter users
  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ✅ Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-semibold">All Users</h1>
          <div className="relative">
            <input
              type="text"
              placeholder="Search users..."
              className="border border-gray-300 px-3 py-2 rounded"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              disabled={loading}
            />
          </div>
        </div>

        {error && <p className="text-red-600 text-center">{error}</p>}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-center">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                  Name
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                  Email
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                  Phone
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                  Created At
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                  Status
                </th>
                <th className="px-6 py-3 text-sm font-semibold text-gray-600">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {currentItems.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-4 text-gray-500">
                    No users found.
                  </td>
                </tr>
              ) : (
                currentItems.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-3 font-medium">{user.name}</td>
                    <td className="px-6 py-3">{user.email}</td>
                    <td className="px-6 py-3">{user.phone}</td>
                    <td className="px-6 py-3">{user.createdAt}</td>
                    <td className="px-6 py-3">
                      <span
                        onClick={() => handleToggleStatus(user.id)}
                        className={`cursor-pointer px-3 py-1 rounded-full text-sm font-semibold ${
                          user.status
                            ? "bg-green-100 text-green-600"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {user.status ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-6 py-3 space-x-3">
                      <button
                        title="View"
                        onClick={() => navigate(`/users/${user.id}`)}
                        className="text-green-500 hover:text-green-600"
                      >
                        <Eye size={18} />
                      </button>
                      <button
                        title="Delete"
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-orange-500 hover:text-orange-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-6 flex justify-center space-x-2">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => setCurrentPage(page)}
              className={`px-3 py-1 rounded ${
                currentPage === page
                  ? "bg-orange-500 text-white"
                  : "border border-orange-500 text-orange-500"
              }`}
            >
              {page}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Users;
