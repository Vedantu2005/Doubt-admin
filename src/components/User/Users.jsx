import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Edit, Trash2, Plus, Upload } from "lucide-react";
import ImportModal from "../ImportModal";

import { 
  db 
} from "../../firebase";  // adjust path
import {
  collection,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from "firebase/firestore";

const Users = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState("");
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const handleOpenImportModal = () => setIsImportModalOpen(true);
  const handleCloseImportModal = () => setIsImportModalOpen(false);

  // 📌 Load users from Firestore
  useEffect(() => {
    const q = query(collection(db, "admin_user"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersArr = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setUsers(usersArr);
    });

    return () => unsubscribe();
  }, []);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedUsers(users.map((user) => user.id));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleSelectUser = (e, id) => {
    if (e.target.checked) {
      setSelectedUsers([...selectedUsers, id]);
    } else {
      setSelectedUsers(selectedUsers.filter((userId) => userId !== id));
    }
  };

  const handleDeleteSelected = async () => {
    try {
      const deletions = selectedUsers.map((uid) =>
        deleteDoc(doc(db, "admin_user", uid))
      );
      await Promise.all(deletions);
      setSelectedUsers([]);
    } catch (error) {
      console.error("Error deleting users:", error);
    }
  };

  const handleToggleStatus = async (user) => {
    try {
      const userRef = doc(db, "admin_user", user.id);
      await updateDoc(userRef, {
        status: !user.status,
      });
    } catch (error) {
      console.error("Error toggling status:", error);
    }
  };

  const filteredUsers = users.filter((user) => {
    const term = searchTerm.toLowerCase();
    return (
      user.name?.toLowerCase().includes(term) ||
      user.email?.toLowerCase().includes(term) ||
      user.role?.toLowerCase().includes(term)
    );
  });

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleDeleteSingle = async (userId) => {
    try {
      await deleteDoc(doc(db, "admin_user", userId));
    } catch (error) {
      console.error("Error deleting user:", error);
    }
  };

  const handleEditUser = (userId) => {
    // navigate to edit page, e.g. /users/edit/:id
    navigate(`/users/edit/${userId}`);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        {/* Top Row */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-semibold">Users</h1>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleOpenImportModal}
              className="px-4 py-2 border border-gray-300 cursor-pointer text-gray-700 text-sm flex items-center space-x-2"
            >
              <Upload size={16} />
              <span>Import</span>
            </button>
            <button
              onClick={() => navigate("/users/add")}
              className="px-4 py-2 text-orange-500 border border-orange-500 cursor-pointer font-medium text-sm flex items-center space-x-2"
            >
              <Plus size={16} />
              <span>Add User</span>
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <span className="text-md text-gray-700">Show:</span>
              <select
                className="border border-gray-300 px-2 py-1 focus:outline-none"
                value={itemsPerPage}
                onChange={(e) => setItemsPerPage(Number(e.target.value))}
              >
                <option value={15}>15</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span className="text-gray-700">Items Per Page</span>
            </div>
            {selectedUsers.length > 0 && (
              <div className="flex space-x-2">
                <button
                  onClick={handleDeleteSelected}
                  className="px-4 py-2 text-orange-500 border border-orange-500 font-medium cursor-pointer"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
          <div className="relative">
            <label htmlFor="search" className="text-md text-gray-400 mr-2">
              Search:
            </label>
            <input
              type="text"
              placeholder=""
              className="border border-gray-300 px-3 py-2 text-sm focus:outline-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 text-center">
              <tr>
                <th className="px-6 py-3">
                  <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-orange-600"
                    onChange={handleSelectAll}
                    checked={
                      selectedUsers.length === users.length &&
                      users.length > 0
                    }
                  />
                </th>
                <th className="px-6 py-3">Avatar</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Role</th>
                <th className="px-6 py-3">Created At</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 text-center">
              {currentItems.map((user) => (
                <tr key={user.id}>
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      className="form-checkbox h-4 w-4 text-orange-600"
                      checked={selectedUsers.includes(user.id)}
                      onChange={(e) => handleSelectUser(e, user.id)}
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div className="h-10 w-10 rounded-full bg-gray-300 flex items-center justify-center text-gray-700 font-bold">
                      {user.name?.[0]?.toUpperCase() || "?"}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">
                    {user.name}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {user.email}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {user.role}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {user.createdAt}
                  </td>
                  <td className="px-6 py-4">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        className="sr-only peer"
                        checked={user.status}
                        onChange={() => handleToggleStatus(user)}
                      />
                      <div className="w-11 h-6 bg-gray-300 rounded-full peer peer-checked:bg-orange-500 transition-colors"></div>
                      <div className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-transform peer-checked:translate-x-5"></div>
                    </label>
                  </td>
                  <td className="px-6 py-4 text-sm font-medium">
                    <div className="flex items-center justify-center space-x-2">
                      <button
                        onClick={() => handleEditUser(user.id)}
                        className="text-orange-500"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDeleteSingle(user.id)}
                        className="text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex justify-center">
          <nav
            className="relative z-0 inline-flex rounded-md"
            aria-label="Pagination"
          >
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`mx-1 px-3 py-2 border border-gray-300 bg-white text-sm font-medium ${
                currentPage === 1
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-50"
              }`}
            >
              &lt;
            </button>
            {(() => {
              let pages = [];
              if (totalPages <= 5) {
                pages = Array.from({ length: totalPages }, (_, i) => i + 1);
              } else {
                if (currentPage <= 3) {
                  pages = [1, 2, 3, "...", totalPages];
                } else if (currentPage >= totalPages - 2) {
                  pages = [
                    1,
                    "...",
                    totalPages - 2,
                    totalPages - 1,
                    totalPages,
                  ];
                } else {
                  pages = [1, "...", currentPage, "...", totalPages];
                }
              }
              return pages.map((page, i) =>
                page === "..." ? (
                  <span
                    key={i}
                    className="mx-1 px-4 py-2 border border-gray-300 bg-white text-sm font-medium"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    onClick={() => paginate(page)}
                    className={`mx-1 px-4 py-2 border border-gray-300 text-sm font-medium ${
                      currentPage === page
                        ? "bg-orange-500 text-white"
                        : "bg-white text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {page}
                  </button>
                )
              );
            })()}
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`mx-1 px-3 py-2 border border-gray-300 bg-white text-sm font-medium ${
                currentPage === totalPages
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-50"
              }`}
            >
              &gt;
            </button>
          </nav>
        </div>
      </div>
      <ImportModal isOpen={isImportModalOpen} onClose={handleCloseImportModal} />
    </div>
  );
};

export default Users;
