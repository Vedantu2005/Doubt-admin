import React, { useState, useEffect, useMemo } from "react";
import { Search, Edit, Trash2, Plus } from "lucide-react";
import * as GiIcons from "react-icons/gi";
import { db } from "../firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
} from "firebase/firestore";
import AddSubCategoryForm from "./AddSubCategoryForm";

// Helper to generate slug from title
const generateSlug = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with -
    .replace(/[^\w\-]+/g, "") // Remove all non-word chars
    .replace(/\-\-+/g, "-"); // Replace multiple - with single -
};

const SubCategories = () => {
  const [subCategories, setSubCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingSubCategory, setEditingSubCategory] = useState(null);
  const [parentCategories, setParentCategories] = useState([]);

  // Fetch parent categories
  useEffect(() => {
    const colRef = collection(db, "categories");
    const unsubscribe = onSnapshot(colRef, (snapshot) => {
      const data = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setParentCategories(data);
    });
    return () => unsubscribe();
  }, []);

  // Fetch subcategories
  useEffect(() => {
    const colRef = collection(db, "sub_categories");
    const unsubscribe = onSnapshot(colRef, (snapshot) => {
      const data = snapshot.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));
      setSubCategories(data);
    });
    return () => unsubscribe();
  }, []);

  const getParentName = (parentId) => {
    const parent = parentCategories.find((cat) => cat.id === parentId);
    return parent ? parent.title || parent.name || "N/A" : "N/A";
  };

  const filtered = useMemo(() => {
    return subCategories.filter((sub) =>
      sub.title.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [subCategories, searchTerm]);

  const handleSave = async (data) => {
    try {
      const slug = data.slug || generateSlug(data.title); // Use custom slug if provided
      const docData = {
        title: data.title,
        slug,
        p_categories: data.p_categories,
        Image: data.Image,
        updatedAt: Date.now(),
        serverUpdatedAt: serverTimestamp(),
      };

      if (editingSubCategory) {
        await updateDoc(doc(db, "sub_categories", editingSubCategory.id), docData);
      } else {
        await addDoc(collection(db, "sub_categories"), {
          ...docData,
          createdAt: Date.now(),
          serverCreatedAt: serverTimestamp(),
        });
      }

      setShowForm(false);
      setEditingSubCategory(null);
    } catch (err) {
      console.error("Failed to save subcategory:", err);
      alert("Failed to save subcategory: " + err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure?")) return;
    try {
      await deleteDoc(doc(db, "sub_categories", id));
    } catch (err) {
      console.error(err);
      alert("Failed to delete subcategory");
    }
  };

  const handleEdit = (sub) => {
    setEditingSubCategory(sub);
    setShowForm(true);
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <h1 className="text-2xl font-semibold mb-6">Sub Categories</h1>
      <div className="bg-white shadow p-6">
        {/* Top Bar */}
        <div className="flex justify-between items-center mb-4">
          <div className="relative flex items-center">
            <Search className="absolute left-3 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-md"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="px-4 py-2 bg-orange-500 text-white flex items-center space-x-2 rounded-md"
          >
            <Plus size={16} /> Add Sub Category
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Image
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Slug
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parent
                </th>
                <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filtered.map((sub) => (
                <tr key={sub.id} className="text-center">
                  <td className="px-6 py-4">
                    {sub.Image?.startsWith("Gi") && GiIcons[sub.Image] ? (
                      React.createElement(GiIcons[sub.Image], { size: 30 })
                    ) : sub.Image ? (
                      <img
                        src={sub.Image}
                        alt={sub.title}
                        className="h-10 w-10 object-cover mx-auto rounded"
                      />
                    ) : (
                      <span className="text-gray-400">N/A</span>
                    )}
                  </td>
                  <td className="px-6 py-4">{sub.title}</td>
                  <td className="px-6 py-4">{sub.slug || "N/A"}</td>
                  <td className="px-6 py-4">{getParentName(sub.p_categories)}</td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center space-x-2">
                      <button
                        onClick={() => handleEdit(sub)}
                        className="text-orange-500 hover:text-orange-700"
                      >
                        <Edit size={18} />
                      </button>
                      <button
                        onClick={() => handleDelete(sub.id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={5} className="text-center py-4 text-gray-500">
                    No subcategories found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showForm && (
        <AddSubCategoryForm
          onSave={handleSave}
          onClose={() => {
            setShowForm(false);
            setEditingSubCategory(null);
          }}
          editingSubCategory={editingSubCategory}
          parentCategories={parentCategories}
        />
      )}
    </div>
  );
};

export default SubCategories;
