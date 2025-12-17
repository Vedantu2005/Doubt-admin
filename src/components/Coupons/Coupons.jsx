import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Edit, Trash2 } from "lucide-react";
import { collection, getDocs, doc, updateDoc, deleteDoc, Timestamp } from "firebase/firestore";
import { db } from "../../firebase"; // Make sure your firebase is initialized

const Coupons = () => {
    const navigate = useNavigate();
    const [coupons, setCoupons] = useState([]);
    const [selectedCoupons, setSelectedCoupons] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(15);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);

    // Fetch coupons from Firebase
    useEffect(() => {
        const fetchCoupons = async () => {
            setLoading(true);
            const snapshot = await getDocs(collection(db, "coupons"));
            const couponsData = snapshot.docs.map((doc) => ({
                id: doc.id,
                ...doc.data(),
            }));
            setCoupons(couponsData);
            setLoading(false);
        };

        fetchCoupons();
    }, []);

    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedCoupons(coupons.map((coupon) => coupon.id));
        } else {
            setSelectedCoupons([]);
        }
    };

    const handleSelectCoupon = (e, id) => {
        if (e.target.checked) {
            setSelectedCoupons([...selectedCoupons, id]);
        } else {
            setSelectedCoupons(selectedCoupons.filter((couponId) => couponId !== id));
        }
    };

    const handleToggleStatus = async (coupon) => {
        try {
            const couponRef = doc(db, "coupons", coupon.id);
            await updateDoc(couponRef, { status: !coupon.status });
            setCoupons((prev) =>
                prev.map((c) => (c.id === coupon.id ? { ...c, status: !c.status } : c))
            );
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const handleDeleteCoupon = async (id) => {
        if (window.confirm("Are you sure you want to delete this coupon?")) {
            try {
                await deleteDoc(doc(db, "coupons", id));
                setCoupons((prev) => prev.filter((c) => c.id !== id));
            } catch (error) {
                console.error("Error deleting coupon:", error);
            }
        }
    };

    const filteredCoupons = coupons.filter(
        (coupon) =>
            coupon.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            coupon.code.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredCoupons.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredCoupons.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    if (loading) return <p className="p-6">Loading coupons...</p>;

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <div className="bg-white rounded-lg shadow p-6">
                {/* Top Row */}
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-3xl font-semibold">Coupons</h1>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate("/addcoupon")}
                            className="px-4 py-2 text-orange-500 border-1 border-orange-500 cursor-pointer font-medium text-sm flex items-center space-x-2"
                        >
                            <Plus size={16} />
                            <span>Add Coupon</span>
                        </button>
                    </div>
                </div>

                {/* Bottom Row */}
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                            <span className="text-md text-gray-700">Show:</span>
                            <select
                                className="border border-gray-300 px-2 py-1 text- focus:outline-none"
                                value={itemsPerPage}
                                onChange={(e) => setItemsPerPage(Number(e.target.value))}
                            >
                                <option value="15">15</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                            </select>
                            <span className="text- text-gray-700">Items Per Page</span>
                        </div>
                    </div>
                    <div className="relative">
                        <label htmlFor="search" className="text-md text-gray-400 mr-2">
                            Search:
                        </label>
                        <input
                            type="text"
                            placeholder=""
                            className="border border-gray-300 bg-none px-3 py-2 text-sm focus:outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 text-center">
                            <tr>
                                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                                    Title
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                                    Code
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                                    Type
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                                    Amount
                                </th>
                               
                                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                                   Per Coupon
                                </th>

                                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                                    Per Customer
                                </th>
                                
                                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                                    Created At
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 text-center">
                            {currentItems.map((coupon) => (
                                <tr key={coupon.id}>

                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {coupon.title}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {coupon.code}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {coupon.type}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {coupon.amount}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {coupon.usagePerCoupon || "Unlimited"}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {coupon.usagePerCustomer || "Unlimited"}
                                    </td>
                                                                        
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {coupon.createdAt?.toDate
                                            ? coupon.createdAt.toDate().toLocaleString()
                                            : coupon.createdAt}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input
                                                type="checkbox"
                                                className="sr-only peer"
                                                checked={coupon.status}
                                                onChange={() => handleToggleStatus(coupon)}
                                            />
                                            <div className="w-11 h-6 bg-gray-200 rounded-full peer peer-checked:bg-orange-500 after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
                                        </label>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                                        <div className="flex items-center justify-center space-x-2">
                                            <Edit
                                                size={18}
                                                className="text-gray-500 cursor-pointer"
                                                onClick={() => navigate(`/editcoupon/${coupon.id}`)}
                                            />
                                            <Trash2
                                                size={18}
                                                className="text-red-500 cursor-pointer"
                                                onClick={() => handleDeleteCoupon(coupon.id)}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="mt-4 flex justify-center">
                    <nav className="relative z-0 inline-flex rounded-md" aria-label="Pagination">
                        <button
                            onClick={() => paginate(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`mx-1 relative inline-flex items-center px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500${currentPage === 1 ? " opacity-50 cursor-not-allowed" : " hover:bg-gray-50 cursor-pointer"
                                }`}
                        >
                            &lt;
                        </button>

                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => paginate(page)}
                                className={`mx-1 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${currentPage === page ? "bg-orange-500 text-white" : "bg-white text-gray-700 hover:bg-gray-50"
                                    }`}
                            >
                                {page}
                            </button>
                        ))}

                        <button
                            onClick={() => paginate(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`mx-1 relative inline-flex items-center px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500${currentPage === totalPages ? " opacity-50 cursor-not-allowed" : " hover:bg-gray-50 cursor-pointer"
                                }`}
                        >
                            &gt;
                        </button>
                    </nav>
                </div>
            </div>
        </div>
    );
};

export default Coupons;
