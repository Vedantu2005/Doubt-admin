import React, { useState, useEffect } from "react";
import { Settings, Image, ClipboardList } from "lucide-react";
import { db } from "../../firebase"; // your initialized Firestore instance

import { collection, getDocs, addDoc } from "firebase/firestore";

// ===================================
// === SLUG GENERATOR UTILITY (NEW) ===
// ===================================

/**
 * Converts a string (like a title) into a URL-friendly slug.
 * E.g., "Honey Buttermilk Bar" -> "honey-buttermilk-bar"
 * @param {string} text - The input string (e.g., product title).
 * @returns {string} The URL slug.
 */
const generateSlug = (text) => {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "") // Remove all non-alphanumeric chars (except spaces and hyphens)
        .replace(/\s+/g, "-");        // Replace spaces with hyphens
};

// ===================================
// === MAIN COMPONENT ===
// ===================================

const AddProductForm = () => {
    const [activeTab, setActiveTab] = useState("General");
    const [isSaving, setIsSaving] = useState(false);

    // General Info
    const [formData, setFormData] = useState({
        title: "",
        code: "",
        shortDescription: "",
        description: "",
        sku: "",
        stockStatus: "In Stock",
        stockQty: "",
    });

    // Categories and Subcategories
    const [categories, setCategories] = useState([]);
    const [subCategories, setSubCategories] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedSubCategory, setSelectedSubCategory] = useState("");

    // Store Selection
    const [stores, setStores] = useState([]);
    const [selectedStore, setSelectedStore] = useState("");

    // Price
    const [price, setPrice] = useState("");
    const [salePrice, setSalePrice] = useState("");

    // Images
    const [mainImagePath, setMainImagePath] = useState("");
    const [galleryImagePaths, setGalleryImagePaths] = useState([]);

    // Fetch categories, subcategories, and stores
    useEffect(() => {
        const fetchData = async () => {
            try {
                const categorySnapshot = await getDocs(collection(db, "categories"));
                const subCategorySnapshot = await getDocs(collection(db, "sub_categories"));
                const storeSnapshot = await getDocs(collection(db, "stores"));

                const catData = categorySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                const subCatData = subCategorySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                const storeData = storeSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                setCategories(catData);
                setSubCategories(subCatData);
                setStores(storeData);
            } catch (error) {
                console.error("Error fetching Firestore data:", error);
            }
        };

        fetchData();
    }, []);

    const handleInputChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const formatText = (command) => {
        if (document.queryCommandSupported(command)) {
            document.execCommand(command, false, null);
        }
    };

    const handleDescriptionChange = (e) => {
        handleInputChange("description", e.target.innerHTML);
    };

    // Handle image uploads
    const handleMainImageChange = (e) => {
        if (e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onloadend = () => setMainImagePath(reader.result);
            reader.readAsDataURL(file);
        }
    };

    const handleGalleryImagesChange = (e) => {
        if (e.target.files.length > 0) {
            const files = Array.from(e.target.files);
            const newPaths = [];
            files.forEach((file) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    newPaths.push(reader.result);
                    if (newPaths.length === files.length) {
                        setGalleryImagePaths((prev) => [...prev, ...newPaths]);
                    }
                };
                reader.readAsDataURL(file);
            });
        }
    };

    const filteredSubCategories = subCategories.filter(
        (sub) => sub.p_categories === selectedCategory
    );

    const handleSubmit = async () => {
        try {
            setIsSaving(true);

            // Validation
            if (!formData.title || !formData.code || !selectedCategory || !selectedStore) {
                alert("Please fill in required fields: Name, SKU, Category, and Store.");
                setIsSaving(false);
                return;
            }

            // 🚀 STEP 1: GENERATE SLUG from the product title
            const productSlug = generateSlug(formData.title);

            const categorySlug =
                categories.find((c) => c.id === selectedCategory)?.slug || selectedCategory;
            const subCategorySlug =
                subCategories.find((s) => s.id === selectedSubCategory)?.slug || null;

            // Find store details
            const selectedStoreData = stores.find((s) => s.id === selectedStore);

            // Add product to Firestore
            await addDoc(collection(db, "yralfoods"), {
                title: formData.title,
                code: formData.code,
                shortDescription: formData.shortDescription,
                description: formData.description,
                sku: formData.sku,
                stockStatus: formData.stockStatus,
                quantity: Number(formData.stockQty) || 0,
                category_id: categorySlug,
                subcategory_id: subCategorySlug,
                price: Number(price) || 0,
                salePrice: Number(salePrice) || null,
                image: mainImagePath,
                gallery: galleryImagePaths,
                store_id: selectedStore,
                store_name: selectedStoreData?.storeName || "",
                createdAt: new Date(),
                // 🚀 STEP 2: ADD THE GENERATED SLUG TO THE DATABASE
                slug: productSlug, 
            });

            alert("✅ Product added successfully!");

            // Reset form
            setFormData({
                title: "",
                code: "",
                shortDescription: "",
                description: "",
                sku: "",
                stockStatus: "In Stock",
                stockQty: "",
            });
            setSelectedCategory("");
            setSelectedSubCategory("");
            setSelectedStore("");
            setPrice("");
            setSalePrice("");
            setMainImagePath("");
            setGalleryImagePaths([]);
        } catch (error) {
            console.error("Error adding product:", error);
            alert("❌ Failed to add product.");
        } finally {
            setIsSaving(false);
        }
    };

    const renderTabContent = () => {
        if (activeTab === "General") {
            return (
                <div className="grid grid-cols-2 gap-6">
                    {/* Product Name */}
                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42">
                            Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => handleInputChange("title", e.target.value)}
                            placeholder="Enter Name"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                        />
                    </div>

                    {/* SKU */}
                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42">
                            SKU <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.code}
                            onChange={(e) => handleInputChange("code", e.target.value)}
                            placeholder="Enter SKU"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                        />
                    </div>

                    {/* Category */}
                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42">
                            Category <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => {
                                setSelectedCategory(e.target.value);
                                setSelectedSubCategory("");
                            }}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none cursor-pointer"
                        >
                            <option value="">Select Category</option>
                            {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                    {c.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Store */}
                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42">
                            Store <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={selectedStore}
                            onChange={(e) => setSelectedStore(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none cursor-pointer"
                        >
                            <option value="">Select Store</option>
                            {stores.map((store) => (
                                <option key={store.id} value={store.id}>
                                    {store.storeName}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Subcategory */}
                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42 mb-2">
                            Subcategory
                        </label>
                        <select
                            value={selectedSubCategory}
                            onChange={(e) => setSelectedSubCategory(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none cursor-pointer"
                        >
                            <option value="">Select Subcategory (optional)</option>
                            {filteredSubCategories.map((s) => (
                                <option key={s.id} value={s.id}>
                                    {s.title}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Short Description */}
                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-44">
                            Short Description <span className="text-red-500">*</span>
                        </label>
                        <div className="flex flex-col gap-1 w-full">
                            <textarea
                                rows="3"
                                value={formData.shortDescription}
                                onChange={(e) =>
                                    handleInputChange("shortDescription", e.target.value)
                                }
                                placeholder="Enter Short Description"
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                            ></textarea>
                            <p className="text-sm text-gray-500 italic">
                                *Maximum 300 characters
                            </p>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42 mb-2">
                            Description
                        </label>
                        <div className="border border-gray-200 w-full">
                            <div className="border-b border-gray-200 bg-gray-50 p-2 flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => formatText("bold")}
                                    className="px-3 py-1 text-sm rounded hover:bg-gray-100 cursor-pointer"
                                >
                                    <b>B</b>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => formatText("italic")}
                                    className="px-3 py-1 text-sm rounded hover:bg-gray-100 cursor-pointer"
                                >
                                    <i>I</i>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => formatText("underline")}
                                    className="px-3 py-1 text-sm rounded hover:bg-gray-100 cursor-pointer"
                                >
                                    <u>U</u>
                                </button>
                            </div>
                            <div
                                contentEditable
                                onInput={handleDescriptionChange}
                                className="p-4 focus:outline-none prose max-w-none"
                                style={{ minHeight: "150px" }}
                                suppressContentEditableWarning={true}
                                dangerouslySetInnerHTML={{ __html: formData.description }}
                            ></div>
                        </div>
                    </div>
                </div>
            );
        }

        // Product Images Tab
        if (activeTab === "Product Images") {
            return (
                <div className="grid grid-cols-2 gap-6">
                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42 mb-2">
                            Main Image
                        </label>
                        <div className="flex flex-col gap-1 w-full">
                            <label
                                htmlFor="file-upload-images"
                                className="flex justify-center px-6 pt-6 pb-6 border border-dashed border-gray-300 bg-gray-50 cursor-pointer h-40 w-40 items-center"
                            >
                                {mainImagePath ? (
                                    <img
                                        src={mainImagePath}
                                        alt="preview"
                                        className="object-cover h-full w-full"
                                    />
                                ) : (
                                    <img
                                        src="/addproduct.png"
                                        alt="placeholder"
                                        className="h-12"
                                    />
                                )}
                                <input
                                    id="file-upload-images"
                                    type="file"
                                    accept="image/*"
                                    className="sr-only"
                                    onChange={handleMainImageChange}
                                />
                            </label>
                            <p className="mt-2 text-sm italic text-gray-500">
                                *Upload image size 600x600px recommended
                            </p>
                        </div>
                    </div>

                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42 mb-2">
                            Gallery Images
                        </label>
                        <div className="flex flex-col gap-1 w-full">
                            <label
                                htmlFor="file-upload-gallery"
                                className="flex justify-center px-6 pt-6 pb-6 border border-dashed border-gray-300 bg-gray-50 cursor-pointer h-40 w-40 items-center"
                            >
                                <img
                                    src="/addproduct.png"
                                    alt="addproduct"
                                    className="h-12"
                                />
                                <input
                                    id="file-upload-gallery"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    className="sr-only"
                                    onChange={handleGalleryImagesChange}
                                />
                            </label>
                            <div className="flex gap-3 mt-2 flex-wrap">
                                {galleryImagePaths.map((path, idx) => (
                                    <img
                                        key={idx}
                                        src={path}
                                        alt="gallery"
                                        className="h-20 w-20 object-cover border"
                                    />
                                ))}
                            </div>
                            <p className="mt-2 text-sm italic text-gray-500">
                                *Upload image size 600x600px recommended
                            </p>
                        </div>
                    </div>
                </div>
            );
        }

        // Inventory Tab
        if (activeTab === "Inventory") {
            return (
                <div className="grid grid-cols-2 gap-6">
                    <div className="flex flex-row gap-4 items-center justify-center col-span-2">
                        <label className="block text-sm font-medium text-gray-700 w-42">
                            Stock Status <span className="text-red-500">*</span>
                        </label>
                        <select
                            value={formData.stockStatus}
                            onChange={(e) =>
                                handleInputChange("stockStatus", e.target.value)
                            }
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none cursor-pointer"
                        >
                            <option>In Stock</option>
                            <option>Out of Stock</option>
                        </select>
                    </div>

                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42">
                            Stock SKU <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.sku}
                            onChange={(e) => handleInputChange("sku", e.target.value)}
                            placeholder="Enter Stock SKU"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                        />
                    </div>

                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42">
                            Stock Quantity <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            value={formData.stockQty}
                            onChange={(e) => handleInputChange("stockQty", e.target.value)}
                            placeholder="Enter Quantity"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                        />
                    </div>

                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42">
                            Price <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="number"
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            placeholder="Enter Regular Price"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                        />
                    </div>

                    <div className="col-span-2 flex flex-row gap-4 items-center justify-center">
                        <label className="block text-sm font-medium text-gray-700 w-42">
                            Sale Price
                        </label>
                        <input
                            type="number"
                            value={salePrice}
                            onChange={(e) => setSalePrice(e.target.value)}
                            placeholder="Enter Sale Price (optional)"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 focus:outline-none"
                        />
                    </div>
                </div>
            );
        }

        return <div className="p-6">Content for {activeTab}</div>;
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h1 className="text-2xl font-semibold mb-6">Add Product</h1>
            <div className="flex bg-white rounded-lg shadow">
                <div className="w-64 border-r border-gray-200 p-4">
                    <nav className="space-y-1">
                        <button
                            onClick={() => setActiveTab("General")}
                            className={`w-full flex items-center px-4 py-2 rounded-lg ${
                                activeTab === "General"
                                    ? "bg-blue-100 text-blue-600"
                                    : "text-gray-700 hover:bg-gray-50"
                            }`}
                        >
                            <Settings className="mr-3 h-4 w-4" /> General
                        </button>
                        <button
                            onClick={() => setActiveTab("Product Images")}
                            className={`w-full flex items-center px-4 py-2 rounded-lg ${
                                activeTab === "Product Images"
                                    ? "bg-blue-100 text-blue-600"
                                    : "text-gray-700 hover:bg-gray-50"
                            }`}
                        >
                            <Image className="mr-3 h-4 w-4" /> Product Images
                        </button>
                        <button
                            onClick={() => setActiveTab("Inventory")}
                            className={`w-full flex items-center px-4 py-2 rounded-lg ${
                                activeTab === "Inventory"
                                    ? "bg-blue-100 text-blue-600"
                                    : "text-gray-700 hover:bg-gray-50"
                            }`}
                        >
                            <ClipboardList className="mr-3 h-4 w-4" /> Inventory
                        </button>
                    </nav>
                </div>
                <div className="flex-1 p-6">{renderTabContent()}</div>
            </div>

            <div className="mt-6 flex justify-end">
                <button
                    onClick={handleSubmit}
                    disabled={isSaving}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSaving ? "Saving..." : "Save Product"}
                </button>
            </div>
        </div>
    );
};

export default AddProductForm;