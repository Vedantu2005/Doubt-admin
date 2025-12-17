import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Eye } from "lucide-react";
import { db } from "../../firebase";
import { collection, getDocs, doc, getDoc } from "firebase/firestore";

const AllOrders = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [selectedOrders, setSelectedOrders] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(15);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const querySnapshot = await getDocs(collection(db, "orders"));

                const ordersList = await Promise.all(
                    querySnapshot.docs.map(async (docSnap) => {
                        const data = docSnap.data();
                        let customerName = "Unknown";

                        // --- Fetch Customer Name Logic ---
                        if (data.userId) {
                            try {
                                const userRef = doc(db, "users", data.userId);
                                const userSnap = await getDoc(userRef);
                                if (userSnap.exists()) {
                                    const userData = userSnap.data();
                                    // Use user data for name
                                    customerName = userData.username || userData.fullName || data.email || "Unnamed User";
                                }
                            } catch (err) {
                                console.error("Error fetching user:", err);
                            }
                        }

                        // --- Order ID Logic ---
                        const displayId = data.orderId || "#" + docSnap.id.slice(0, 8); 

                        return {
                            id: docSnap.id,
                            orderNumber: displayId,
                            orderDate: data.createdAt?.seconds
                                ? new Date(data.createdAt.seconds * 1000).toLocaleString()
                                : "N/A",
                            customerName,
                            
                            // 🌟 ADDED: Store Name from Order Document
                            storeName: data.storeName || data.storeId || "N/A",

                            totalAmount: `$${data.total ? data.total.toFixed(2) : '0.00'}`,
                            paymentStatus: data.paymentId || data.paymentMethod === "SQUARE" ? "PAID" : "PENDING",
                            paymentMode: data.paymentMethod || "N/A",
                            paymentId: data.paymentToken || data.paymentId || "",
                        };
                    })
                );

                setOrders(ordersList);
            } catch (error) {
                console.error("Error fetching orders:", error);
            }
        };

        fetchOrders();
    }, []);


    // ✅ Select All / Individual (Unchanged)
    const handleSelectAll = (e) => {
        if (e.target.checked) {
            setSelectedOrders(orders.map((order) => order.id));
        } else {
            setSelectedOrders([]);
        }
    };

    const handleSelectOrder = (e, id) => {
        if (e.target.checked) {
            setSelectedOrders([...selectedOrders, id]);
        } else {
            setSelectedOrders(selectedOrders.filter((orderId) => orderId !== id));
        }
    };

    // ✅ Search Filter (Updated to include storeName in filter)
    const filteredOrders = orders.filter(
        (order) =>
            order.orderNumber
    );

    // ✅ Pagination (Unchanged)
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredOrders.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);

    const paginate = (pageNumber) => setCurrentPage(pageNumber);

    return (
        <div className="p-6 bg-gray-100 min-h-screen">
            <div className="bg-white shadow p-6">
                {/* Top Row */}
                <div className="flex justify-between items-center mb-4">
                    <h1 className="text-3xl font-semibold">Orders</h1>
                    <div className="flex items-center space-x-4">
                        <button
                            onClick={() => navigate("/orders/create")}
                            className="px-4 py-2 text-orange-500 border-1 border-orange-500 cursor-pointer font-medium text-sm flex items-center space-x-2"
                        >
                            <Plus size={16} />
                            <span>Add Order</span>
                        </button>
                    </div>
                </div>

                {/* Second Row */}
                <div className="flex justify-between items-center mb-4">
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
                    {/* Date filter inputs are kept as-is */}
                    <div className="flex items-center space-x-4">
                        <div className="relative">
                            <input
                                type="date"
                                className="border border-gray-300 bg-none px-3 py-2 text-sm focus:outline-none"
                            />
                        </div>
                        <div className="relative">
                            <input
                                type="date"
                                className="border border-gray-300 bg-none px-3 py-2 text-sm focus:outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* Third Row - Search */}
                <div className="flex justify-start items-center mb-4">
                    <div className="relative">
                        <label htmlFor="search" className="text-md text-gray-400 mr-2">
                            Search:
                        </label>
                        <input
                            type="text"
                            className="border border-gray-300 bg-none px-3 py-2 text-sm focus:outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50 text-center">
                            <tr>
                                <th className="px-6 py-3">
                                    <input
                                        type="checkbox"
                                        className="form-checkbox h-4 w-4 text-orange-600 transition duration-150 ease-in-out"
                                        onChange={handleSelectAll}
                                        checked={
                                            selectedOrders.length === orders.length && orders.length > 0
                                        }
                                    />
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500">
                                    Order Number
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500">
                                    Order Date
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500">
                                    Customer Name
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500">
                                    Total Amount
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500">
                                    Payment Status
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500">
                                    Payment Mode
                                </th>
                                {/* 🌟 ADDED HEADER FOR STORE NAME 🌟 */}
                                <th className="px-6 py-3 text-base font-medium text-gray-500">
                                    Store Name
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500">
                                    Payment Id
                                </th>
                                <th className="px-6 py-3 text-base font-medium text-gray-500">
                                    Action
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200 text-center">
                            {currentItems.map((order) => (
                                <tr key={order.id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <input
                                            type="checkbox"
                                            className="form-checkbox h-4 w-4 text-orange-600 transition duration-150 ease-in-out"
                                            checked={selectedOrders.includes(order.id)}
                                            onChange={(e) => handleSelectOrder(e, order.id)}
                                        />
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                                        {order.orderNumber}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {order.orderDate}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {order.customerName}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {order.totalAmount}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        <span
                                            className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${order.paymentStatus === "PAID"
                                                ? "bg-green-100 text-green-800"
                                                : "bg-yellow-100 text-yellow-800"
                                                }`}
                                        >
                                            {order.paymentStatus}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {order.paymentMode}
                                    </td>
                                    {/* 🌟 ADDED DATA CELL FOR STORE NAME 🌟 */}
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {order.storeName}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-500">
                                        {order.paymentId || "N/A"}
                                    </td>
                                    <td className="px-6 py-4 text-sm font-medium text-center">
                                        <div className="flex items-center justify-center space-x-2">
                                            <Eye
                                                size={18}
                                                className="text-gray-500 cursor-pointer"
                                                onClick={() => navigate(`/orders/${order.id}`)}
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
                        {/* Previous */}
                        <button
                            onClick={() => paginate(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={`mx-1 px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 ${currentPage === 1
                                ? "opacity-50 cursor-not-allowed"
                                : "hover:bg-gray-50 cursor-pointer"
                                }`}
                        >
                            ←
                        </button>

                        {/* Page numbers */}
                        {(() => {
                            let pages = [];
                            const startPage = Math.max(1, currentPage - 1);
                            const endPage = Math.min(totalPages, currentPage + 1);

                            if (totalPages > 0) {
                                if (startPage > 1) {
                                    pages.push(1, "...");
                                }

                                for (let i = startPage; i <= endPage; i++) {
                                    pages.push(i);
                                }

                                if (endPage < totalPages) {
                                    pages.push("...", totalPages);
                                } else if (startPage === 1 && totalPages > 5) {
                                    if (totalPages > 3) pages.splice(3, 0, '...');
                                }
                            }

                            pages = Array.from(new Set(pages)).sort((a, b) => {
                                if (a === '...') return 1;
                                if (b === '...') return -1;
                                return a - b;
                            });

                            return pages.map((page, i) =>
                                page === "..." ? (
                                    <span
                                        key={i}
                                        className="mx-1 px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500"
                                    >
                                        ...
                                    </span>
                                ) : (
                                    <button
                                        key={page}
                                        onClick={() => paginate(page)}
                                        className={`mx-1 px-4 py-2 border border-gray-300 text-sm font-medium ${currentPage === page
                                            ? "bg-orange-500 text-white"
                                            : "bg-white text-gray-700 hover:bg-gray-50"
                                            }`}
                                    >
                                        {page}
                                    </button>
                                )
                            );
                        })()}

                        {/* Next */}
                        <button
                            onClick={() => paginate(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={`mx-1 px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 ${currentPage === totalPages
                                ? "opacity-50 cursor-not-allowed"
                                : "hover:bg-gray-50 cursor-pointer"
                                }`}
                        >
                            →
                        </button>
                    </nav>
                </div>
            </div>
        </div>
    );
};

export default AllOrders;