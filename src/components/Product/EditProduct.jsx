import React, { useState, useEffect } from "react";
import { Settings, Image, ClipboardList } from "lucide-react";
import { useParams, useNavigate } from "react-router-dom";
import { db } from "../../firebase";
import { collection, getDocs, doc, getDoc, updateDoc } from "firebase/firestore";

// ===================================
// === SLUG GENERATOR UTILITY (NEW) ===
// ===================================

/**
 * Converts a string (like a title) into a URL-friendly slug.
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

const EditProduct = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("General");
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    // General Info & Inventory fields
    const [formData, setFormData] = useState({
        title: "",
        code: "", // Used as SKU in the General tab
        shortDescription: "",
        description: "",
        sku: "", // Used as Stock SKU in the Inventory tab
        stockStatus: "In Stock",
        stockQty: "",
    });

    // Categories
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
    const [mainImage, setMainImage] = useState(null); // New file object to upload
    const [existingMainImage, setExistingMainImage] = useState(""); // Existing Base64/URL
    const [galleryImages, setGalleryImages] = useState([]); // New file objects to upload
    const [existingGallery, setExistingGallery] = useState([]); // Existing Base64/URLs

    /**
     * Helper to convert a File object to Base64 string for saving to Firestore
     */
    const fileToBase64 = file =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = err => reject(err);
        });

    /**
     * Effect to fetch all data: Categories, Subcategories, Stores, and Product Document.
     */
    useEffect(() => {
        const fetchAllData = async () => {
            try {
                // Fetch dependencies and the specific product document
                const [catSnap, subCatSnap, storeSnap, prodDoc] = await Promise.all([
                    getDocs(collection(db, "categories")),
                    getDocs(collection(db, "sub_categories")),
                    getDocs(collection(db, "stores")), 
                    getDoc(doc(db, "yralfoods", id))
                ]);

                const cats = catSnap.docs.map(d => ({ id: d.id, ...d.data() }));
                const subs = subCatSnap.docs.map(d => ({ id: d.id, ...d.data() }));
                const storeData = storeSnap.docs.map(d => ({ id: d.id, ...d.data() }));

                setCategories(cats);
                setSubCategories(subs);
                setStores(storeData);

                if (prodDoc.exists()) {
                    const data = prodDoc.data();
                    
                    // Populate formData with existing product data
                    setFormData({
                        title: data.title || "",
                        code: data.code || "",
                        shortDescription: data.shortDescription || "",
                        description: data.description || "",
                        sku: data.sku || "",
                        stockStatus: data.stockStatus || "In Stock",
                        stockQty: data.quantity?.toString() || "", 
                    });
                    
                    // Set pricing, store, and image states
                    setPrice(data.price?.toString() || "");
                    setSalePrice(data.salePrice?.toString() || "");
                    setExistingMainImage(data.image || "");
                    setExistingGallery(data.gallery || []);

                    // Find category/subcategory/store IDs
                    // NOTE: This assumes category/subcategory documents store their ID in the 'slug' field.
                    const categoryObj = cats.find(c => c.slug === data.category_id) || cats.find(c => c.id === data.category_id);
                    const subCategoryObj = subs.find(s => s.slug === data.subcategory_id) || subs.find(s => s.id === data.subcategory_id);
                    
                    setSelectedCategory(categoryObj ? categoryObj.id : "");
                    setSelectedSubCategory(subCategoryObj ? subCategoryObj.id : "");
                    setSelectedStore(data.store_id || ""); // Populate selected store
                } else {
                    // If document not found
                    alert("Product not found!");
                    navigate("/allproducts");
                }
            } catch (err) {
                console.error("Error fetching data:", err);
                alert("Failed to load product data.");
            } finally {
                setLoading(false);
            }
        };

        fetchAllData();
    }, [id, navigate]); // Depend on 'id' and 'navigate'

    // Handle standard input change for formData
    const handleInputChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));
    
    // Filter subcategories based on the selected category
    const filteredSubCategories = subCategories.filter(sub => sub.p_categories === selectedCategory);

    /**
     * Handles the form submission and updates the product document in Firestore.
     */
    const handleSubmit = async () => {
        try {
            // Validation: Checks Name, SKU (Code), Category, and Store
            if (!formData.title || !formData.code || !selectedCategory || !selectedStore || !formData.shortDescription || !formData.sku || !formData.stockQty || !price) {
                alert("Please fill all required fields in General and Inventory tabs.");
                // Set active tab to General if validation fails here
                if (!formData.title || !formData.code || !selectedCategory || !selectedStore || !formData.shortDescription) {
                     setActiveTab("General");
                } else if (!formData.sku || !formData.stockQty || !price) {
                     setActiveTab("Inventory");
                }
                return;
            }

            setUpdating(true);

            // 🚀 STEP 1: GENERATE SLUG from the potentially modified product title
            const productSlug = generateSlug(formData.title);

            // 2. Prepare Images
            const mainImageBase64 = mainImage ? await fileToBase64(mainImage) : existingMainImage;
            let galleryBase64 = [...existingGallery];
            
            // Convert new File objects in galleryImages to Base64 and append to existing gallery
            if (galleryImages.length > 0) {
                const newGalleryBase64 = await Promise.all(galleryImages.map(fileToBase64));
                galleryBase64 = [...existingGallery, ...newGalleryBase64];
            }

            // 3. Prepare Slugs and Store Info
            const categorySlug = categories.find(c => c.id === selectedCategory)?.slug || selectedCategory;
            const subCategorySlug = subCategories.find(s => s.id === selectedSubCategory)?.slug || null;
            const selectedStoreData = stores.find((s) => s.id === selectedStore);

            // 4. Update Document
            const docRef = doc(db, "yralfoods", id);
            await updateDoc(docRef, {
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
                image: mainImageBase64,
                gallery: galleryBase64,
                store_id: selectedStore,
                store_name: selectedStoreData?.storeName || "",
                updatedAt: new Date(),
                // 🚀 STEP 5: SAVE THE NEWLY GENERATED SLUG
                slug: productSlug, 
            });

            alert("✅ Product updated successfully!");
            navigate("/allproducts");
        } catch (err) {
            console.error("Error updating product:", err);
            alert("❌ Failed to update product.");
        } finally {
            setUpdating(false);
        }
    };

    /**
     * Renders the content for the currently active tab.
     */
    const renderTabContent = () => {
        if (loading) return <div className="text-center p-6 text-lg font-medium">Loading product data...</div>;

        if (activeTab === "General") {
            return (
                <div className="grid grid-cols-1 gap-6">
                    {/* Name */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Name <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={formData.title}
                            onChange={(e) => handleInputChange("title", e.target.value)}
                            placeholder="Enter Name"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>
                    {/* SKU (corresponds to formData.code) */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">SKU <span className="text-red-500">*</span></label>
                        <input
                            type="text"
                            value={formData.code}
                            onChange={(e) => handleInputChange("code", e.target.value)}
                            placeholder="Enter SKU"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>
                    {/* Category */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Category <span className="text-red-500">*</span></label>
                        <select
                            value={selectedCategory}
                            onChange={(e) => { setSelectedCategory(e.target.value); setSelectedSubCategory(""); }}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500 cursor-pointer"
                        >
                            <option value="">Select Category</option>
                            {categories.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                        </select>
                    </div>
                    {/* Store */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Store <span className="text-red-500">*</span></label>
                        <select
                            value={selectedStore}
                            onChange={(e) => setSelectedStore(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500 cursor-pointer"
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
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Subcategory</label>
                        <select
                            value={selectedSubCategory}
                            onChange={(e) => setSelectedSubCategory(e.target.value)}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500 cursor-pointer"
                            disabled={!selectedCategory || filteredSubCategories.length === 0}
                        >
                            <option value="">Select Subcategory (optional)</option>
                            {filteredSubCategories.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                        </select>
                    </div>
                    {/* Short Description */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Short Desc. <span className="text-red-500">*</span></label>
                        <div className="flex flex-col gap-1 w-full">
                            <textarea
                                rows="3"
                                value={formData.shortDescription}
                                onChange={(e) => handleInputChange("shortDescription", e.target.value)}
                                placeholder="Enter Short Description"
                                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500"
                            ></textarea>
                            <p className="text-xs text-gray-500 italic">*Maximum 300 characters</p>
                        </div>
                    </div>
                    {/* Description (rich text) */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Description</label>
                        <div className="border border-gray-300 w-full rounded-md overflow-hidden">
                            <div className="border-b border-gray-200 bg-gray-50 p-2 flex flex-wrap gap-2">
                                <button type="button" onClick={() => document.execCommand("bold")} className="px-3 py-1 text-sm rounded hover:bg-gray-100 cursor-pointer"><b>B</b></button>
                                <button type="button" onClick={() => document.execCommand("italic")} className="px-3 py-1 text-sm rounded hover:bg-gray-100 cursor-pointer"><i>I</i></button>
                                <button type="button" onClick={() => document.execCommand("underline")} className="px-3 py-1 text-sm rounded hover:bg-gray-100 cursor-pointer"><u>U</u></button>
                            </div>
                            <div
                                contentEditable
                                onInput={(e) => handleInputChange("description", e.currentTarget.innerHTML)}
                                className="p-4 focus:outline-none prose max-w-none"
                                style={{ minHeight: "150px" }}
                                suppressContentEditableWarning={true}
                                dangerouslySetInnerHTML={{ __html: formData.description }}
                            />
                        </div>
                    </div>
                </div>
            );
        }

        if (activeTab === "Product Images") {
            return (
                <div className="grid grid-cols-1 gap-6">
                    {/* Main Image */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Main Image</label>
                        <div className="flex flex-col gap-2 w-full">
                            <label className="relative flex justify-center border border-dashed border-gray-300 bg-gray-50 cursor-pointer h-40 w-40 items-center rounded-md overflow-hidden">
                                {mainImage ? (
                                    <img src={URL.createObjectURL(mainImage)} alt="preview" className="object-cover h-full w-full" />
                                ) : existingMainImage ? (
                                    <img src={existingMainImage} alt="existing" className="h-full w-full object-cover" />
                                ) : (
                                    <Image className="h-10 w-10 text-gray-400" />
                                )}
                                <input 
                                    type="file" 
                                    accept="image/*" 
                                    className="sr-only" 
                                    onChange={e => e.target.files[0] && setMainImage(e.target.files[0])} 
                                />
                            </label>
                            <p className="text-xs text-gray-500 italic">*Upload image size 600x600px recommended. Uploading a new file will replace the existing one.</p>
                        </div>
                    </div>

                    {/* Gallery Images */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                           <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Gallery Images</label>
                           <div className="flex flex-col gap-2 w-full">
                                <div className="flex flex-wrap gap-3">
                                    {/* Existing gallery images */}
                                    {existingGallery.map((img, idx) => (
                                        <div key={`exist-${idx}`} className="relative h-28 w-28 border border-gray-300 rounded-md">
                                            <img src={img} alt={`gallery ${idx}`} className="h-full w-full object-cover rounded-md" />
                                            <button
                                                type="button"
                                                onClick={() => setExistingGallery(existingGallery.filter((_, i) => i !== idx))}
                                                className="absolute top-[-8px] right-[-8px] bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-sm hover:bg-red-600 shadow-md"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}

                                    {/* New gallery images preview */}
                                    {galleryImages.map((file, idx) => (
                                        <div key={`new-${idx}`} className="relative h-28 w-28 border border-blue-500 border-2 rounded-md opacity-75">
                                            <img src={URL.createObjectURL(file)} alt={`new gallery ${idx}`} className="h-full w-full object-cover rounded-md" />
                                            <button
                                                type="button"
                                                onClick={() => setGalleryImages(galleryImages.filter((_, i) => i !== idx))}
                                                className="absolute top-[-8px] right-[-8px] bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-sm hover:bg-red-600 shadow-md"
                                            >
                                                ×
                                            </button>
                                        </div>
                                    ))}

                                    {/* Add new gallery image button */}
                                    <label className="flex justify-center border border-dashed border-gray-300 bg-gray-50 cursor-pointer h-28 w-28 items-center rounded-md hover:bg-gray-100">
                                        <Image className="h-8 w-8 text-gray-400" />
                                        <input
                                            type="file"
                                            accept="image/*"
                                            multiple
                                            className="sr-only"
                                            onChange={e => setGalleryImages([...galleryImages, ...Array.from(e.target.files)])}
                                        />
                                    </label>
                                </div>
                                <p className="text-xs text-gray-500 italic">*New images will be appended to the existing gallery.</p>
                           </div>
                    </div>
                </div>
            );
        }

        if (activeTab === "Inventory") {
            return (
                <div className="grid grid-cols-1 gap-6">
                    {/* Stock Status */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Stock Status <span className="text-red-500">*</span></label>
                        <select 
                            value={formData.stockStatus} 
                            onChange={e => handleInputChange("stockStatus", e.target.value)} 
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500 cursor-pointer"
                        >
                            <option>In Stock</option>
                            <option>Out of Stock</option>
                        </select>
                    </div>
                    {/* Stock SKU */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Stock SKU <span className="text-red-500">*</span></label>
                        <input 
                            type="text" 
                            value={formData.sku} 
                            onChange={e => handleInputChange("sku", e.target.value)} 
                            placeholder="Enter Stock SKU"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500" 
                        />
                    </div>
                    {/* Stock Quantity */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Stock Quantity <span className="text-red-500">*</span></label>
                        <input 
                            type="number" 
                            value={formData.stockQty} 
                            onChange={e => handleInputChange("stockQty", e.target.value)} 
                            placeholder="Enter Quantity"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500" 
                        />
                    </div>
                    {/* Price (Regular Price) */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Price <span className="text-red-500">*</span></label>
                        <input 
                            type="number" 
                            value={price} 
                            onChange={e => setPrice(e.target.value)} 
                            placeholder="Enter Regular Price"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500" 
                        />
                    </div>
                    {/* Sale Price */}
                    <div className="flex flex-row gap-4 items-start justify-center">
                        <label className="block text-sm font-medium text-gray-700 min-w-[120px] pt-2">Sale Price</label>
                        <input 
                            type="number" 
                            value={salePrice} 
                            onChange={e => setSalePrice(e.target.value)} 
                            placeholder="Enter Sale Price (optional)"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-orange-500 focus:border-orange-500" 
                        />
                    </div>
                </div>
            );
        }

        return null;
    };

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">✏️ Edit Product ({id})</h1>
            <div className="flex bg-white rounded-xl shadow-lg overflow-hidden">
                {/* Sidebar */}
                <div className="w-64 border-r border-gray-200 p-4 bg-white">
                    <nav className="space-y-1">
                        <button
                            onClick={() => setActiveTab("General")}
                            className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors duration-150 ${activeTab === "General" ? "text-orange-600 bg-orange-100 font-semibold" : "text-gray-700 hover:bg-gray-50"}`}
                        >
                            <Settings className="mr-3" size={20} /> General Info
                        </button>
                        <button
                            onClick={() => setActiveTab("Product Images")}
                            className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors duration-150 ${activeTab === "Product Images" ? "text-orange-600 bg-orange-100 font-semibold" : "text-gray-700 hover:bg-gray-50"}`}
                        >
                            <Image className="mr-3" size={20} /> Product Images
                        </button>
                        <button
                            onClick={() => setActiveTab("Inventory")}
                            className={`w-full flex items-center px-4 py-3 rounded-lg text-left transition-colors duration-150 ${activeTab === "Inventory" ? "text-orange-600 bg-orange-100 font-semibold" : "text-gray-700 hover:bg-gray-50"}`}
                        >
                            <ClipboardList className="mr-3" size={20} /> Inventory & Pricing
                        </button>
                    </nav>
                </div>

                {/* Main content */}
                <div className="flex-1 p-8">
                    {renderTabContent()}

                    {/* Update Product Button */}
                    {!loading && (
                        <div className="mt-8 flex justify-end">
                            <button
                                onClick={handleSubmit}
                                className="px-8 py-3 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition-colors duration-150 disabled:opacity-50"
                                disabled={updating}
                            >
                                {updating ? "Updating..." : "Save Changes"}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default EditProduct;