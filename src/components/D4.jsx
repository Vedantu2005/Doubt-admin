import React, { useState, useEffect, useRef } from 'react';

// --- Icon Components ---
const EditIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-blue-500 hover:text-blue-700"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);

const DeleteIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-red-500 hover:text-red-700"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);


const StarIcon = ({ filled, onClick, onMouseOver, onMouseLeave }) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className={`h-6 w-6 cursor-pointer ${filled ? 'text-yellow-500' : 'text-gray-300'}`} 
        viewBox="0 0 20 20" 
        fill="currentColor"
        onClick={onClick}
        onMouseOver={onMouseOver}
        onMouseLeave={onMouseLeave}
    >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

// --- Reusable UI Components ---
const StockStatus = ({ inStock }) => (
    <span className={`px-3 py-1 rounded-md text-xs font-semibold ${inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
        {inStock ? 'In Stock' : 'Out of Stock'}
    </span>
);

const StarRating = ({ rating }) => (
    <div className="flex">
        {[...Array(5)].map((_, i) => <StarIcon key={i} filled={i < rating} />)}
    </div>
);

// --- Custom Dropdown Component ---
const CustomDropdown = ({ options, selected, onSelect, placeholder }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const dropdownRef = useRef(null);

    const filteredOptions = options.filter(option =>
        option.toLowerCase().includes(searchTerm.toLowerCase())
    );

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (option) => {
        onSelect(option);
        setIsOpen(false);
        setSearchTerm('');
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="bg-gray-100 border border-gray-300 text-gray-700 py-2 pl-3 pr-8 rounded-lg text-sm focus:outline-none w-full text-left flex justify-between items-center"
            >
                {selected || placeholder}
                <svg className={`w-4 h-4 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </button>
            {isOpen && (
                <div className="absolute z-10 mt-1 w-full bg-white rounded-lg shadow-lg border border-gray-200 max-h-60 overflow-y-auto">
                    <div className="p-2">
                        <input
                            type="text"
                            placeholder="Search..."
                            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <ul>
                        {filteredOptions.map((option, index) => (
                            <li
                                key={index}
                                className="px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 cursor-pointer"
                                onClick={() => handleSelect(option)}
                            >
                                {option}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

// --- Modal Component for Editing Products ---
const EditModal = ({ item, onSave, onClose }) => {
    const [formData, setFormData] = useState(item);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave(formData);
    };

    return (
        <div className="fixed inset-0 bg-black/10 bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-md">
                <h2 className="text-2xl font-bold mb-6 text-gray-800">Edit Product</h2>
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="name">Product Name</label>
                        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:border-blue-500" />
                    </div>
                    <div className="mb-4">
                        <label className="block text-gray-700 text-sm font-semibold mb-2" htmlFor="quantity">Quantity</label>
                        <input type="number" name="quantity" id="quantity" value={formData.quantity} onChange={handleChange} className="w-full px-3 py-2 border rounded-lg text-gray-700 focus:outline-none focus:border-blue-500" />
                    </div>
                    <div className="mb-6">
                        <label className="flex items-center">
                            <input type="checkbox" name="inStock" checked={formData.inStock} onChange={handleChange} className="form-checkbox h-5 w-5 text-blue-600" />
                            <span className="ml-2 text-gray-700">In Stock</span>
                        </label>
                    </div>
                    <div className="flex justify-end gap-4">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Cancel</button>
                        <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600">Save Changes</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

// --- Confirmation Modal for Deleting ---
const DeleteConfirmModal = ({ onConfirm, onCancel, count = 1 }) => (
    <div className="fixed inset-0 bg-black/10 bg-opacity-50 flex justify-center items-center z-50">
        <div className="bg-white rounded-lg shadow-lg p-8 w-full max-w-sm">
            <h2 className="text-xl font-bold mb-4 text-gray-800">Are you sure?</h2>
            <p className="text-gray-600 mb-6">
                Do you really want to delete {count > 1 ? `these ${count} items` : 'this item'}? This process cannot be undone.
            </p>
            <div className="flex justify-end gap-4">
                <button onClick={onCancel} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300">Cancel</button>
                <button onClick={onConfirm} className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">Delete</button>
            </div>
        </div>
    </div>
);

// --- UPDATED: Reviews Page Component (Edit functionality removed) ---
const ReviewsPage = ({ reviews, onBack }) => {
    // --- State for reviews, modals, and pagination ---
    const [reviewList, setReviewList] = useState(reviews);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(15);
    const [searchTerm, setSearchTerm] = useState('');
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [deleteAction, setDeleteAction] = useState(null); // { type: 'delete-single' | 'delete-bulk', item?: Review }
    const [selectedItems, setSelectedItems] = useState([]);

    // --- Filtering and Pagination Logic ---
    const filteredReviews = reviewList.filter(review =>
        review.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        review.productName.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredReviews.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredReviews.length / itemsPerPage);

    // --- Event Handlers ---
    const handleDeleteSingleClick = (review) => {
        setDeleteAction({ type: 'delete-single', item: review });
        setIsDeleteModalOpen(true);
    };

    const handleDeleteBulkClick = () => {
        setDeleteAction({ type: 'delete-bulk' });
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (deleteAction.type === 'delete-bulk') {
            setReviewList(prevList => prevList.filter(item => !selectedItems.includes(item.createdAt)));
            setSelectedItems([]);
        } else if (deleteAction.type === 'delete-single') {
            setReviewList(prevList => prevList.filter(item => item.createdAt !== deleteAction.item.createdAt));
        }
        setIsDeleteModalOpen(false);
        setDeleteAction(null);
    };
    
    // --- Handlers for checkboxes ---
    const handleSelectItem = (id) => {
        setSelectedItems(prev =>
            prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id]
        );
    };

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            const allItemIdsOnPage = currentItems.map(item => item.createdAt);
            setSelectedItems(prev => [...new Set([...prev, ...allItemIdsOnPage])]);
        } else {
            const allItemIdsOnPage = currentItems.map(item => item.createdAt);
            setSelectedItems(prev => prev.filter(id => !allItemIdsOnPage.includes(id)));
        }
    };
    
    const isAllSelectedOnPage = currentItems.length > 0 && currentItems.every(item => selectedItems.includes(item.createdAt));

    return (
        <div className="bg-white shadow-lg p-6 w-full">
            {isDeleteModalOpen && (
                <DeleteConfirmModal 
                    onConfirm={confirmDelete} 
                    onCancel={() => setIsDeleteModalOpen(false)} 
                    count={deleteAction.type === 'delete-bulk' ? selectedItems.length : 1}
                />
            )}
            
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Reviews</h2>
                <button onClick={onBack} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 text-sm">
                    &larr; Back to Dashboard
                </button>
            </div>

            <div className="flex justify-between items-center mb-4 text-sm">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                        <span>Show:</span>
                        <select
                            value={itemsPerPage}
                            onChange={(e) => {
                                setItemsPerPage(Number(e.target.value));
                                setCurrentPage(1);
                            }}
                            className="border border-gray-300 rounded-md p-1"
                        >
                            <option value={15}>15</option>
                            <option value={25}>25</option>
                            <option value={50}>50</option>
                        </select>
                        <span>Items Per Page</span>
                    </div>

                    {selectedItems.length > 0 && (
                        <button 
                            onClick={handleDeleteBulkClick}
                            className="flex items-center gap-2 px-3 py-1 bg-orange-500 text-white rounded-md hover:bg-orange-600 transition-colors"
                        >
                            <DeleteIcon className="h-4 w-4" />
                            <span>Delete Selected ({selectedItems.length})</span>
                        </button>
                    )}
                </div>
                <div className="flex items-center gap-2">
                    <span>Search:</span>
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="border border-gray-300 rounded-md p-1 w-64"
                        placeholder="By Customer or Product..."
                    />
                </div>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead>
                        <tr className="border-b border-gray-200 bg-gray-50 text-gray-600">
                            <th className="py-3 px-4 font-semibold w-12">
                                <input 
                                    type="checkbox" 
                                    onChange={handleSelectAll}
                                    checked={isAllSelectedOnPage}
                                />
                            </th>
                            <th className="py-3 px-4 font-semibold">Image</th>
                            <th className="py-3 px-4 font-semibold">Customer Name</th>
                            <th className="py-3 px-4 font-semibold">Product Name</th>
                            <th className="py-3 px-4 font-semibold">Rating</th>
                            <th className="py-3 px-4 font-semibold">Create At</th>
                            <th className="py-3 px-4 font-semibold">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {currentItems.map((review) => (
                            <tr key={review.createdAt} className="border-b border-gray-200 hover:bg-gray-50">
                                <td className="py-3 px-4">
                                    <input 
                                        type="checkbox" 
                                        checked={selectedItems.includes(review.createdAt)}
                                        onChange={() => handleSelectItem(review.createdAt)}
                                    />
                                </td>
                                <td className="py-3 px-4"><img src={review.img} alt={review.productName} className="rounded-md w-10 h-10 object-cover" /></td>
                                <td className="py-3 px-4 text-gray-700 capitalize">{review.customerName}</td>
                                <td className="py-3 px-4 text-gray-700">{review.productName}</td>
                                <td className="py-3 px-4"><StarRating rating={review.rating} /></td>
                                <td className="py-3 px-4 text-gray-600">{review.createdAt}</td>
                                <td className="py-3 px-4">
                                    {/* --- MODIFIED: Edit button removed --- */}
                                    <button onClick={() => handleDeleteSingleClick(review)}><DeleteIcon /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-center items-center mt-4">
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                    >
                        &lt;
                    </button>
                    <span className="px-3 py-1 bg-orange-500 text-white rounded text-sm">{currentPage}</span>
                    <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages || totalPages === 0}
                        className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
                    >
                        &gt;
                    </button>
                </div>
            </div>
        </div>
    );
};


const D4 = () => {
    // --- Initial Data ---
    const initialStockReportData = [
        { name: 'Gym Coords Set', quantity: 60, inStock: true, img: '/img1.png' },
        { name: 'Mini Dress', quantity: 23, inStock: true, img: '/img2.png' },
        { name: 'Tan Cargo Shorts', quantity: 129, inStock: true, img: '/img3.png' },
        { name: 'Chic Mini Dress', quantity: 36, inStock: true, img: '/img4.png' },
        { name: 'Boyfriend Shirts', quantity: 27, inStock: true, img: '/img5.png' },
        { name: 'Cozy Sky Hoodie', quantity: 65, inStock: true, img: '/veg2.png' },
        { name: 'Cami Tank top', quantity: 80, inStock: true, img: '/veg3.png' },
        { name: 'Classic Jacket', quantity: 25, inStock: true, img: '/veg4.png' },
    ];
    
    // --- Component State ---
    const [stockReportData, setStockReportData] = useState(initialStockReportData);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [currentItem, setCurrentItem] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [selectedTopProductFilter, setSelectedTopProductFilter] = useState('');
    const [showReviewsPage, setShowReviewsPage] = useState(false);

    // --- Event Handlers ---
    const handleEditClick = (item) => {
        setCurrentItem(item);
        setIsEditModalOpen(true);
    };

    const handleDeleteClick = (item) => {
        setCurrentItem(item);
        setIsDeleteModalOpen(true);
    };
    
    const handleSaveChanges = (updatedItem) => {
        setStockReportData(stockReportData.map(item => item.name === updatedItem.name ? updatedItem : item));
        setIsEditModalOpen(false);
        setCurrentItem(null);
    };

    const confirmDelete = () => {
        setStockReportData(stockReportData.filter(item => item.name !== currentItem.name));
        setIsDeleteModalOpen(false);
        setCurrentItem(null);
    };

    const handleViewAllReviews = () => setShowReviewsPage(true);

    // --- Sample Data ---
    const allReviewsData = [
        { img: '/veg4.png', productName: 'Classic Jacket', customerName: 'Rhoda Mayer', rating: 5, createdAt: '25/6/2024 3:52 pm' },
        { img: '/veg5.png', productName: 'Versatile Shacket', customerName: 'john due', rating: 3, createdAt: '21/6/2024 3:37 pm' },
        { img: '/img1.png', productName: 'Gym Coords Set', customerName: 'Alice Johnson', rating: 4, createdAt: '20/6/2024 11:10 am' },
        { img: '/img2.png', productName: 'Mini Dress', customerName: 'Bob Williams', rating: 3, createdAt: '19/6/2024 9:00 pm' },
        { img: '/img3.png', productName: 'Tan Cargo Shorts', customerName: 'Charlie Brown', rating: 5, createdAt: '18/6/2024 1:25 pm' },
        { img: '/img4.png', productName: 'Chic Mini Dress', customerName: 'Diana Prince', rating: 4, createdAt: '17/6/2024 4:45 pm' },
    ];
    const latestReviewsData = allReviewsData.slice(0, 2);

    const topSellingData = [
        { img: '/img1.png', date: '21 Jun 2024', name: 'Gym Coords Set', price: '$15.00', orders: 0, stock: 60, amount: '0.00' },
        { img: '/img2.png', date: '26 Jun 2024', name: 'Mini Dress', price: '$14.70', orders: 0, stock: 23, amount: '0.00' },
        { img: '/img3.png', date: '26 Jun 2024', name: 'Tan Cargo Shorts', price: '$9.96', orders: 1, stock: 129, amount: '10.46' },
        { img: '/img4.png', date: '26 Jun 2024', name: 'Chic Mini Dress', price: '$9.40', orders: 0, stock: 36, amount: '0.00' },
        { img: '/img5.png', date: '26 Jun 2024', name: 'Boyfriend Shirts', price: '$10.56', orders: 1, stock: 27, amount: '31.52' },
    ];
    
    const categoryOptions = ['Baby Essentials', 'Bag Emporium', 'Bags', 'Books', 'Clothing', 'Electronics'];
    const topProductFilterOptions = ['Daily', 'Weekly', 'Monthly'];

    // --- Conditional Rendering Logic ---
    if (showReviewsPage) {
        return <ReviewsPage reviews={allReviewsData} onBack={() => setShowReviewsPage(false)} />;
    }

    return (
        <div className="font-sans p-4 sm:p-6 lg:p-8">
            {isEditModalOpen && <EditModal item={currentItem} onSave={handleSaveChanges} onClose={() => setIsEditModalOpen(false)} />}
            {isDeleteModalOpen && <DeleteConfirmModal onConfirm={confirmDelete} onCancel={() => setIsDeleteModalOpen(false)} />}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">

                <div className="lg:col-span-2 bg-white shadow-lg p-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-gray-800">Product Stock Report</h3>
                        <div className="w-48">
                           <CustomDropdown
                                options={categoryOptions}
                                selected={selectedCategory}
                                onSelect={setSelectedCategory}
                                placeholder="Select Category"
                            />
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">
                            <thead>
                                <tr className="border-b border-gray-100 bg-gray-100 text-sm text-gray-500">
                                    <th className="py-3 px-4 font-semibold">Image</th>
                                    <th className="py-3 px-4 font-semibold">Name</th>
                                    <th className="py-3 px-4 font-semibold">Quantity</th>
                                    <th className="py-3 px-4 font-semibold">Stock</th>
                                    <th className="py-3 px-4 font-semibold">Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {stockReportData.map((item, index) => (
                                    <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="py-3 px-4"><img src={item.img} alt={item.name} className="rounded-md w-10 h-10 object-cover" /></td>
                                        <td className="py-3 px-4 text-gray-700">{item.name}</td>
                                        <td className="py-3 px-4 text-gray-600">{item.quantity}</td>
                                        <td className="py-3 px-4"><StockStatus inStock={item.inStock} /></td>
                                        <td className="py-3 px-4">
                                            <div className="flex items-center space-x-2">
                                                <button onClick={() => handleEditClick(item)}><EditIcon /></button>
                                                <button onClick={() => handleDeleteClick(item)}><DeleteIcon /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div className="lg:col-span-1 flex flex-col gap-8">
                    <div className="bg-white shadow-lg p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Latest Reviews</h3>
                            <button onClick={handleViewAllReviews} className="text-sm text-red-500 cursor-pointer hover:underline">View All</button>
                        </div>
                        <div className="space-y-4">
                            {latestReviewsData.map((review, index) => (
                                <div key={index} className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <img src={review.img} alt={review.productName} className="rounded-md w-10 h-10 object-cover" />
                                        <div>
                                            <p className="text-sm font-semibold text-gray-700">{review.productName}</p>
                                            <p className="text-xs text-gray-500 capitalize">{review.customerName}</p>
                                        </div>
                                    </div>
                                    <StarRating rating={review.rating} />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white shadow-lg p-6">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-xl font-bold text-gray-800">Top Selling Product</h3>
                             <div className="w-36">
                               <CustomDropdown
                                    options={topProductFilterOptions}
                                    selected={selectedTopProductFilter}
                                    onSelect={setSelectedTopProductFilter}
                                    placeholder="Select"
                                />
                            </div>
                        </div>
                        <div className="space-y-3">
                            {topSellingData.map((product, index) => (
                                <div key={index} className="flex items-center space-x-3">
                                    <img src={product.img} alt={product.name} className="rounded-md w-10 h-10 object-cover" />
                                    <div className="flex-1">
                                        <div className="flex justify-between items-center">
                                            <p className="text-sm font-semibold text-gray-700">{product.name}</p>
                                            <p className="text-sm text-gray-600">Price: <span className="font-semibold text-gray-800">{product.price}</span></p>
                                        </div>
                                        <div className="flex justify-between items-center text-xs text-gray-500 mt-1">
                                            <span>{product.date}</span>
                                            <span>Orders: {product.orders}</span>
                                            <span>Stock: {product.stock}</span>
                                            <span>Amount: {product.amount}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default D4;