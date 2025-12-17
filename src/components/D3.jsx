import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom'; // Import useNavigate for routing
import { db } from '../firebase'; // Adjust path if needed
import { 
    collection, 
    query, 
    getDocs, 
    doc, 
    getDoc, 
    orderBy, 
    limit 
} from 'firebase/firestore'; 

// --- Reusable Icon Components ---
const ActionIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <circle cx="12" cy="12" r="10" strokeOpacity="0.5" />
        <circle cx="12" cy="12" r="3" />
    </svg>
);

const SortIcon = ({ sortOrder }) => {
    if (sortOrder === 'asc') {
        // Arrow pointing up
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" /></svg>;
    }
    if (sortOrder === 'desc') {
        // Arrow pointing down
        return <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>;
    }
    // Default up and down arrows
    return <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" /></svg>;
};

// --- Main Recent Orders Component ---
const D3 = () => {
    const navigate = useNavigate();
    
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortOrder, setSortOrder] = useState('desc'); // 'asc' or 'desc'

    // --- Formatter for date display ---
    const formatDate = (dateValue) => {
        if (!dateValue) return 'N/A';
        
        let date;
        if (dateValue.seconds) {
            date = new Date(dateValue.seconds * 1000);
        } else if (dateValue instanceof Date) {
            date = dateValue;
        } else {
            date = new Date(dateValue);
        }

        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return date.toLocaleDateString('en-US', options);
    };

    // --- Data Fetching Logic ---
    useEffect(() => {
        const fetchRecentOrders = async () => {
            setLoading(true);
            try {
                // Query: Get the 7 most recent orders, ordered by creation date descending
                const ordersQuery = query(
                    collection(db, "orders"),
                    orderBy('createdAt', 'desc'),
                    limit(7)
                );
                const querySnapshot = await getDocs(ordersQuery);

                const ordersList = await Promise.all(
                    querySnapshot.docs.map(async (docSnap) => {
                        const data = docSnap.data();
                        let customerName = "Unknown";
                        
                        // Try to fetch customer name from 'users' collection
                        if (data.userId) {
                            try {
                                const userRef = doc(db, "users", data.userId);
                                const userSnap = await getDoc(userRef);
                                if (userSnap.exists()) {
                                    const userData = userSnap.data();
                                    customerName = 
                                        userData.fullName || 
                                        (userData.firstName && userData.lastName ? `${userData.firstName} ${userData.lastName}` : userData.firstName) || 
                                        data.email || 
                                        "Unnamed User";
                                }
                            } catch (err) {
                                console.error("Error fetching user:", err);
                            }
                        }

                        // Determine payment status
                        const isPaid = data.paymentId || data.paymentMethod === "SQUARE" || data.paymentMethod === "COD" || data.status === "Delivered";
                        const paymentStatus = isPaid ? "Paid" : "Pending";
                        
                        return {
                            id: docSnap.id, 
                            number: data.orderId || `#${docSnap.id.slice(0, 6)}`, 
                            date: data.createdAt, 
                            name: customerName,
                            amount: `$${data.total ? data.total.toFixed(2) : '0.00'}`,
                            payment: paymentStatus,
                            // 🌟 ADDED: Store Name from order document
                            storeName: data.storeName || data.storeId || "N/A", 
                        };
                    })
                );

                setOrders(ordersList);

            } catch (error) {
                console.error("Error fetching recent orders:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchRecentOrders();
    }, []); // Run only once on mount

    // --- Handler to sort by date (re-sorts the fetched data in memory) ---
    const handleSort = () => {
        const newSortOrder = sortOrder === 'asc' ? 'desc' : 'asc';
        setSortOrder(newSortOrder);
        
        // Sorting logic based on the internal Date object/Timestamp value
        const sortedOrders = [...orders].sort((a, b) => {
            const dateA = a.date.seconds ? a.date.seconds : new Date(a.date).getTime() / 1000;
            const dateB = b.date.seconds ? b.date.seconds : new Date(b.date).getTime() / 1000;
            
            return newSortOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });
        setOrders(sortedOrders);
    };
    
    // --- Handler for action button click ---
    const handleActionClick = (id) => {
        // Navigate to the full order details page using the Firestore ID
        navigate(`/orders/${id}`); 
    };

    // --- Reusable Component for Payment Status Badge ---
    const PaymentStatus = ({ status }) => {
        let statusClasses = '';
        switch (status.toLowerCase()) {
            case 'pending':
                statusClasses = 'bg-orange-100 text-orange-600';
                break;
            case 'paid':
                statusClasses = 'bg-green-100 text-green-600';
                break;
            case 'failed':
                statusClasses = 'bg-red-100 text-red-600';
                break;
            default:
                statusClasses = 'bg-gray-100 text-gray-600';
        }
        return (
            <span className={`px-2 py-1 rounded-full text-xs font-semibold ${statusClasses}`}>
                {status.toUpperCase()}
            </span>
        );
    };

    if (loading) {
        return (
            <div className="font-sans p-4 sm:p-6 lg:p-8 bg-gray-50">
                <div className="bg-white rounded-lg shadow-lg p-6 text-center">
                    <h3 className="text-xl font-bold text-gray-800 mb-6">Recent Orders</h3>
                    <p className="text-gray-500">Loading recent orders...</p>
                </div>
            </div>
        );
    }
    
    return (
        <div className="font-sans p-4 sm:p-6 lg:p-8 bg-gray-50">
            <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-6">Recent Orders</h3>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="border-b bg-gray-50 text-sm text-gray-500">
                                <th className="py-3 px-4 font-semibold">Number</th>
                                <th className="py-3 px-4 font-semibold">
                                    <button onClick={handleSort} className="flex items-center focus:outline-none">
                                        Date
                                        <SortIcon sortOrder={sortOrder} />
                                    </button>
                                </th>
                                <th className="py-3 px-4 font-semibold">Name</th>
                                {/* 🌟 ADDED HEADER 🌟 */}
                                <th className="py-3 px-4 font-semibold">Store</th> 
                                <th className="py-3 px-4 font-semibold">Amount</th>
                                <th className="py-3 px-4 font-semibold">Payment</th>
                                <th className="py-3 px-4 font-semibold">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {orders.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="py-4 px-4 text-center text-gray-500">
                                        No recent orders found.
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                    <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                                        <td className="py-4 px-4 font-bold text-gray-800">{order.number}</td>
                                        <td className="py-4 px-4 text-gray-600">{formatDate(order.date)}</td>
                                        <td className="py-4 px-4 text-gray-600 capitalize">{order.name}</td>
                                        {/* 🌟 ADDED DATA CELL 🌟 */}
                                        <td className="py-4 px-4 text-gray-600">{order.storeName}</td>
                                        <td className="py-4 px-4 text-gray-800">{order.amount}</td>
                                        <td className="py-4 px-4">
                                            <PaymentStatus status={order.payment} />
                                        </td>
                                        <td className="py-4 px-4">
                                            <button onClick={() => handleActionClick(order.id)} className="hover:opacity-75">
                                                <ActionIcon />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

            </div>
        </div>
    );
}

export default D3;