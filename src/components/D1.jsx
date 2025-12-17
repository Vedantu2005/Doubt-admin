import React, { useState, useEffect } from 'react';
import {
    Clock3,
    FileCog,
    Ban,
    Truck,
    Box,
    PackageCheck,
    Wallet,
    Bookmark,
    ShoppingBag,
    Store,
    Users
} from 'lucide-react';
// Import Firebase essentials for dynamic fetching
import { db } from '../firebase'; // Adjust this path if needed
import { collection, query, getDocs, orderBy, where } from 'firebase/firestore'; 

// --- Component Helpers (Keeping Structure) ---

const StatusCard = ({ icon, title, count, bgColor }) => (
    <div className="bg-gray-50 p-4 flex items-center space-x-4">
        <div className={`p-3 ${bgColor}`}>
            {icon}
        </div>
        <div>
            <p className="text-gray-500 text-sm">{title}</p>
            <p className="text-2xl font-bold">{count}</p>
        </div>
    </div>
);

const SummaryCard = ({ icon, title, value, bgColor }) => (
    <div className="bg-white p-4 flex items-center space-x-4 shadow">
        <div className={`p-3 ${bgColor}`}>
            {icon}
        </div>
        <div>
            <p className="text-gray-500 text-sm">{title}</p>
            <p className="text-xl font-bold">{value}</p>
        </div>
    </div>
);

// Define the order status types and their corresponding icons/colors
const orderStatusDefinitions = [
    { name: "Pending", icon: <Clock3 className="h-8 w-8 text-orange-500" />, bgColor: "bg-orange-100" },
    { name: "Processing", icon: <FileCog className="h-8 w-8 text-cyan-500" />, bgColor: "bg-cyan-100" },
    { name: "Shipped", icon: <Truck className="h-8 w-8 text-purple-500" />, bgColor: "bg-purple-100" },
    { name: "Out for delivery", icon: <Box className="h-8 w-8 text-blue-500" />, bgColor: "bg-blue-100" },
    { name: "Delivered", icon: <PackageCheck className="h-8 w-8 text-green-500" />, bgColor: "bg-green-100" },
    { name: "Cancelled", icon: <Ban className="h-8 w-8 text-red-500" />, bgColor: "bg-red-100" },
];


// --- Main Dashboard Component ---

const D1 = () => {
    // State for dynamic counts
    const [stats, setStats] = useState({
        orderStatusCounts: {},
        totalRevenue: 0,
        totalProducts: 0,
        totalOrders: 0,
        totalStores: 0,
        totalUsers: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAllStats = async () => {
            setLoading(true);

            try {
                // --- 1. Fetch Orders, Revenue, and Status Counts ---
                let revenue = 0;
                let orderCounts = {};

                const ordersSnapshot = await getDocs(collection(db, "orders"));
                
                ordersSnapshot.forEach((doc) => {
                    const data = doc.data();
                    const status = data.status || "Unknown";
                    
                    // a) Calculate Total Revenue (only count if order total is a valid number)
                    if (typeof data.total === 'number') {
                        revenue += data.total;
                    }

                    // b) Count Order Statuses
                    orderCounts[status] = (orderCounts[status] || 0) + 1;
                });
                
                const totalOrdersCount = ordersSnapshot.size;

                // --- 2. Fetch Total Products (yralfoods) ---
                const productsSnapshot = await getDocs(collection(db, "yralfoods"));
                const totalProductsCount = productsSnapshot.size;

                // --- 3. Fetch Total Stores (stores) ---
                const storesSnapshot = await getDocs(collection(db, "stores"));
                const totalStoresCount = storesSnapshot.size;

                // --- 4. Fetch Total Users (users) ---
                const usersSnapshot = await getDocs(collection(db, "users"));
                const totalUsersCount = usersSnapshot.size;


                // --- 5. Update State ---
                setStats({
                    orderStatusCounts: orderCounts,
                    totalRevenue: revenue,
                    totalProducts: totalProductsCount,
                    totalOrders: totalOrdersCount,
                    totalStores: totalStoresCount,
                    totalUsers: totalUsersCount,
                });

            } catch (error) {
                console.error("Error fetching dashboard statistics:", error);
                // On error, set counts to 0
                setStats(prev => ({ ...prev, totalRevenue: 0, totalProducts: 0, totalOrders: 0, totalStores: 0, totalUsers: 0 }));
            } finally {
                setLoading(false);
            }
        };

        fetchAllStats();
    }, []); 

    // Helper function to format currency
    const formatCurrency = (amount) => {
        // Simple fixed formatting assuming 'C$' currency from previous context, otherwise use '$'
        return `$${amount.toFixed(2)}`;
    };

    const getStatusCount = (statusName) => {
        return stats.orderStatusCounts[statusName] || 0;
    };
    
    const { totalRevenue, totalProducts, totalOrders, totalStores, totalUsers } = stats;

    return (
        <div className="bg-gray-100 font-sans p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Welcome Card */}
                <div className="lg:col-span-1 bg-white shadow-lg overflow-hidden rounded-lg">
                    <img src="/welcome.webp" alt="Abstract background" className="w-full h-40 object-cover" />
                    <div className="p-6">
                        <h2 className="text-2xl font-bold text-gray-800 mb-2">Welcome Back Admin</h2>
                        <p className="text-gray-600">
                            Manage application's data and operations with real time analytics, user management tools and customizable reports.
                        </p>
                    </div>
                </div>

                {/* Right Column: Order Status */}
                <div className="lg:col-span-2 bg-white shadow-lg p-6 rounded-lg">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-gray-800">Order Status {loading ? '(Loading...)' : ''}</h3>
                        <div className="relative">
                            <select className="appearance-none bg-gray-100 border border-gray-300 text-gray-700 py-2 pl-3 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-gray-500">
                                {/* Filtering logic goes here (currently static) */}
                                <option>Filter By</option>
                                <option>Last 7 days</option>
                                <option>Last 30 days</option>
                                <option>All time</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {orderStatusDefinitions.map((status) => (
                            <StatusCard
                                key={status.name}
                                icon={status.icon}
                                title={status.name}
                                count={loading ? "..." : getStatusCount(status.name)}
                                bgColor={status.bgColor}
                            />
                        ))}
                    </div>
                </div>

                {/* Bottom Row: Summary Cards (Dynamic Data) */}
                <div className="lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                    <SummaryCard
                        icon={<Wallet className="h-6 w-6 text-gray-600" />}
                        title="Total Revenue"
                        value={loading ? "..." : formatCurrency(totalRevenue)}
                        bgColor="bg-gray-200"
                    />
                    <SummaryCard
                        icon={<Bookmark className="h-6 w-6 text-green-600" />}
                        title="Total Products"
                        value={loading ? "..." : totalProducts}
                        bgColor="bg-green-100"
                    />
                    <SummaryCard
                        icon={<ShoppingBag className="h-6 w-6 text-pink-600" />}
                        title="Total Orders"
                        value={loading ? "..." : totalOrders}
                        bgColor="bg-pink-100"
                    />
                    <SummaryCard
                        icon={<Store className="h-6 w-6 text-blue-600" />}
                        title="Total Stores"
                        value={loading ? "..." : totalStores}
                        bgColor="bg-blue-100"
                    />
                    <SummaryCard
                        icon={<Users className="h-6 w-6 text-orange-600" />}
                        title="Total Users"
                        value={loading ? "..." : totalUsers}
                        bgColor="bg-orange-100"
                    />
                </div>

            </div>
        </div>
    );
}

export default D1;