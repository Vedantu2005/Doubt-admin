import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../../firebase"; // your initialized Firestore instance

import {
    collection,
    getDocs,
    deleteDoc,
    doc,
} from "firebase/firestore";

const AllProducts = () => {
    const [products, setProducts] = useState([]);
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [subcategoryFilter, setSubcategoryFilter] = useState("All");
    const [weightFilter, setWeightFilter] = useState("All"); // NEW: Weight filter
    const [priceSort, setPriceSort] = useState("none"); // 'asc' | 'desc' | 'none'
    const navigate = useNavigate();

    // Open/close modal
    const handleOpenImportModal = () => setIsImportModalOpen(true);
    const handleCloseImportModal = () => setIsImportModalOpen(false);

    // Fetch products
    const fetchProductsFromFirestore = async () => {
        try {
            const productsCollection = collection(db, "yralfoods");
            const querySnapshot = await getDocs(productsCollection);
            const productsList = querySnapshot.docs.map((docSnap) => {
                const data = docSnap.data();
                return {
                    id: docSnap.id,
                    name: data.title || "N/A",
                    price: parseFloat(data.price) || 0,
                    stock: data.quantity || 0,
                    store: data.subcategory_id || "N/A",
                    image: data.image || data.gallery?.[0] || "",
                    category: data.category_id || "N/A",
                    approve: data.approve || false,
                    status: data.status || false,
                    weights: data.weightPrices?.map((wp) => wp.weight) || [], // NEW: extract weights array
                };
            });
            setProducts(productsList);
            setFilteredProducts(productsList);
        } catch (error) {
            console.error("Error fetching products: ", error);
        }
    };

    useEffect(() => {
        fetchProductsFromFirestore();
    }, []);

    // Delete product
    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure you want to delete this product?")) return;

        try {
            await deleteDoc(doc(db, "yralfoods", id));
            setProducts((prev) => prev.filter((p) => p.id !== id)); // update UI
            setFilteredProducts((prev) => prev.filter((p) => p.id !== id));
            console.log("Deleted successfully!");
        } catch (error) {
            console.error("Error deleting product: ", error);
        }
    };

    // Edit product (navigate to edit page)
    const handleEdit = (id) => {
        navigate(`/edit-product/${id}`);
    };

    // Get unique categories, subcategories, and weights for filter dropdowns
    const uniqueCategories = ["All", ...new Set(products.map((p) => p.category))];
    const uniqueSubcategories = ["All", ...new Set(products.map((p) => p.store))];
    const uniqueWeights = ["All", ...new Set(products.flatMap((p) => p.weights))]; // NEW: flatten weights

    // Filter, search, and sort
    useEffect(() => {
        let updated = [...products];

        // Search filter (by name)
        if (searchTerm.trim() !== "") {
            updated = updated.filter((p) =>
                p.name.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Category filter
        if (categoryFilter !== "All") {
            updated = updated.filter((p) => p.category === categoryFilter);
        }

        // Subcategory filter
        if (subcategoryFilter !== "All") {
            updated = updated.filter((p) => p.store === subcategoryFilter);
        }

        // Weight filter (NEW)
        if (weightFilter !== "All") {
            updated = updated.filter((p) => p.weights.includes(weightFilter));
        }

        // Price sort
        if (priceSort === "asc") {
            updated.sort((a, b) => a.price - b.price);
        } else if (priceSort === "desc") {
            updated.sort((a, b) => b.price - a.price);
        }

        setFilteredProducts(updated);
    }, [searchTerm, categoryFilter, subcategoryFilter, weightFilter, priceSort, products]);

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <div className="bg-white rounded-lg shadow p-6">
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-3xl font-semibold">Products</h1>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={handleOpenImportModal}
                            className="px-4 py-2 border border-gray-300 text-gray-700 text-sm"
                        >
                            Import
                        </button>
                        <button
                            onClick={() => navigate("/add-product")}
                            className="px-4 py-2 text-orange-500 border border-orange-500 font-medium text-sm"
                        >
                            Add Product
                        </button>
                    </div>
                </div>

                {/* Filters and Search */}
                {/* Filters and Search */}
                <div className="flex flex-wrap gap-4 mb-6">

                    {/* Search with label */}
                    <div className="flex flex-col">
                        <label htmlFor="searchInput" className="mb-1 font-medium text-gray-700">
                            Search Products
                        </label>
                        <input
                            id="searchInput"
                            type="text"
                            placeholder="Search products..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="border border-gray-300 rounded px-3 py-2 flex-grow max-w-xs"
                        />
                    </div>

                    {/* Category filter with label */}
                    <div className="flex flex-col">
                        <label htmlFor="categoryFilter" className="mb-1 font-medium text-gray-700">
                            Category
                        </label>
                        <select
                            id="categoryFilter"
                            value={categoryFilter}
                            onChange={(e) => setCategoryFilter(e.target.value)}
                            className="border border-gray-300 rounded px-3 py-2"
                        >
                            {uniqueCategories.map((cat) => (
                                <option key={cat} value={cat}>
                                    {cat}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Subcategory filter with label */}
                    <div className="flex flex-col">
                        <label htmlFor="subcategoryFilter" className="mb-1 font-medium text-gray-700">
                            Sub Category
                        </label>
                        <select
                            id="subcategoryFilter"
                            value={subcategoryFilter}
                            onChange={(e) => setSubcategoryFilter(e.target.value)}
                            className="border border-gray-300 rounded px-3 py-2"
                        >
                            {uniqueSubcategories.map((subcat) => (
                                <option key={subcat} value={subcat}>
                                    {subcat}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex flex-col">
                        <label htmlFor="weightFilter" className="mb-1 font-medium text-gray-700">
                            Weight
                        </label>
                        <select
                            id="weightFilter"
                            value={weightFilter}
                            onChange={(e) => setWeightFilter(e.target.value)}
                            className="border border-gray-300 rounded px-3 py-2"
                        >
                            {uniqueWeights.map((weight) => (
                                <option key={weight} value={weight}>
                                    {weight}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Price sort with label */}
                    <div className="flex flex-col">
                        <label htmlFor="priceSort" className="mb-1 font-medium text-gray-700">
                            Sort by Price
                        </label>
                        <select
                            id="priceSort"
                            value={priceSort}
                            onChange={(e) => setPriceSort(e.target.value)}
                            className="border border-gray-300 rounded px-3 py-2"
                        >
                            <option value="none">None</option>
                            <option value="asc">Low to High</option>
                            <option value="desc">High to Low</option>
                        </select>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 text-center">
                            <tr>
                                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase">
                                    Image
                                </th>
                                <th className="px-6 py-3 text-sm font-medium text-gray-500">Name</th>
                                <th className="px-6 py-3 text-sm font-medium text-gray-500">Price</th>
                                <th className="px-6 py-3 text-sm font-medium text-gray-500">Stock</th>
                                <th className="px-6 py-3 text-sm font-medium text-gray-500">
                                    Category
                                </th>
                                <th className="px-6 py-3 text-sm font-medium text-gray-500">
                                    Sub Category
                                </th>
                                <th className="px-6 py-3 text-sm font-medium text-gray-500">
                                    Weight
                                </th>
                                <th className="px-6 py-3 text-sm font-medium text-gray-500">Action</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 text-center">
                            {filteredProducts.length > 0 ? (
                                filteredProducts.map((product) => (
                                    <tr key={product.id}>
                                        <td className="px-6 py-4">
                                            {product.image ? (
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    className="h-10 w-10 object-cover rounded"
                                                />
                                            ) : (
                                                <span>No Image</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">{product.name}</td>
                                        <td className="px-6 py-4">₹{product.price.toFixed(2)}</td>
                                        <td className="px-6 py-4">{product.stock}</td>
                                        <td className="px-6 py-4">{product.category}</td>
                                        <td className="px-6 py-4">{product.store}</td>
                                        <td className="px-6 py-4">
                                            {product.weights.length > 0 ? product.weights.join(", ") : "N/A"}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleEdit(product.id)}
                                                className="text-orange-500 hover:underline"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => handleDelete(product.id)}
                                                className="text-red-600 ml-4 hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8" className="py-6 text-gray-500">
                                        No products found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Import Modal */}
            {isImportModalOpen && (
                <div className="fixed top-0 left-0 w-full h-full bg-black bg-opacity-50 flex items-center justify-center">
                    <div className="bg-white p-4 rounded shadow">
                        <h2 className="text-xl mb-4">Import Products</h2>
                        <button onClick={handleCloseImportModal} className="text-red-600">
                            Close
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AllProducts;
