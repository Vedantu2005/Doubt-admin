import React, { useState, useEffect } from "react";
import { Search, Edit, Trash2, Plus } from "lucide-react";
import * as GiIcons from "react-icons/gi";
import AddCategoryForm from "./AddCategoryForm";
import { db } from "../firebase";
import {
    collection,
    onSnapshot,
    addDoc,
    updateDoc,
    deleteDoc,
    doc,
} from "firebase/firestore";

const ProductListingCategories = () => {
    const [categories, setCategories] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [showAddForm, setShowAddForm] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    useEffect(() => {
        const colRef = collection(db, "categories");
        const unsubscribe = onSnapshot(colRef, (snapshot) => {
            const data = snapshot.docs.map((docSnap) => ({
                id: docSnap.id,
                ...docSnap.data(),
            }));
            setCategories(data);
        });
        return () => unsubscribe();
    }, []);

    const filteredCategories = categories.filter((cat) =>
        cat.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleSaveCategory = async (catData) => {
        try {
            if (editingCategory) {
                await updateDoc(doc(db, "categories", editingCategory.id), catData);
            } else {
                await addDoc(collection(db, "categories"), catData);
            }
            setShowAddForm(false);
            setEditingCategory(null);
        } catch (err) {
            console.error(err);
            alert("Failed to save category");
        }
    };

    const handleCancelAdd = () => {
        setShowAddForm(false);
        setEditingCategory(null);
    };

    const handleEdit = (cat) => {
        setEditingCategory(cat);
        setShowAddForm(true);
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this category?")) return;
        try {
            await deleteDoc(doc(db, "categories", id));
        } catch (err) {
            console.error(err);
            alert("Failed to delete category");
        }
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h1 className="text-3xl font-semibold mb-4">Categories</h1>
            <div className="bg-white shadow p-6">
                <div className="flex justify-between items-center mb-4">
                    <div className="relative flex items-center">
                        <Search className="absolute left-3 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder="Search..."
                            className="pl-10 pr-4 py-2 border border-gray-300 focus:ring-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="px-4 py-2 bg-orange-500 text-white hover:bg-orange-600 flex items-center space-x-2 cursor-pointer"
                    >
                        <Plus size={16} />
                        <span>Add Category</span>
                    </button>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
<thead className="bg-gray-50">
  <tr>
    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
      Image / Icon
    </th>
    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
      Category Name
    </th>
    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
      Slug
    </th>
    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
      Options
    </th>
  </tr>
</thead>
<tbody className="bg-white divide-y divide-gray-200">
  {showAddForm && (
    <AddCategoryForm
      onSave={handleSaveCategory}
      onCancel={handleCancelAdd}
      editingCategory={editingCategory}
    />
  )}
  {filteredCategories.map((cat) => (
    <tr key={cat.id}>
      <td className="px-6 py-4 text-center">
        {cat.c_image?.startsWith("data:") ? (
          <img
            src={cat.c_image}
            alt={cat.title}
            className="h-10 w-10 object-cover mx-auto"
          />
        ) : (
          (() => {
            const IconComp = GiIcons[cat.c_image];
            return IconComp ? <IconComp size={28} className="mx-auto" /> : null;
          })()
        )}
      </td>

      {/* Category Name */}
      <td className="px-6 py-4 text-center">{cat.title}</td>

      {/* Slug */}
      <td className="px-6 py-4 text-center">{cat.slug}</td>

      {/* Options */}
      <td className="px-6 py-4 text-center">
        <div className="flex items-center space-x-2 justify-center">
          <button
            onClick={() => handleEdit(cat)}
            className="text-orange-500 hover:text-orange-700 cursor-pointer"
          >
            <Edit size={18} />
          </button>
          <button
            onClick={() => handleDelete(cat.id)}
            className="text-red-600 hover:text-red-800 cursor-pointer"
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
            </div>
        </div>
    );
};

export default ProductListingCategories;
