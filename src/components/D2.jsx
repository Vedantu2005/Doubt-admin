import React, { useState, useEffect } from 'react';
// 🚨 FIREBASE IMPORTS
import { db } from '../firebase'; // Adjust path if needed
import { collection, query, getDocs } from 'firebase/firestore'; 

// --- Main Dashboard Analytics Component ---

const D2 = () => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [tooltip, setTooltip] = useState({
        visible: false,
        content: { month: '', revenue: 0, commission: 0 },
        x: 0,
        y: 0,
    });
    
    // 🌟 NEW STATE for Dynamic Data 🌟
    const [storeAnalytics, setStoreAnalytics] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- Data for the Chart (Static for now, only Top Stores updated) ---
    const chartData = [
        { month: "Jan '24", revenue: 0, commission: 0 },
        { month: "Feb '24", revenue: 0, commission: 0 },
        { month: "Mar '24", revenue: 0, commission: 0 },
        { month: "Apr '24", revenue: 0, commission: 0 },
        { month: "May '24", revenue: 0, commission: 0 },
        { month: "Jun '24", revenue: 0, commission: 0 },
        { month: "Jul '24", revenue: 2500, commission: 0 },
        { month: "Aug '24", revenue: 0, commission: 0 },
        { month: "Sep '24", revenue: 0, commission: 0 },
        { month: "Oct '24", revenue: 0, commission: 0 },
        { month: "Nov '24", revenue: 0, commission: 0 },
        { month: "Dec '24", revenue: 0, commission: 0 },
    ];
    
    const yAxisLabels = ['$3000.00', '$2500.00', '$2000.00', '$1500.00', '$1000.00', '$500.00', '$0.00'];
    
    // --- Data Fetching and Aggregation Effect ---
    useEffect(() => {
        const fetchStoreData = async () => {
            setLoading(true);
            try {
                // 1. Fetch All Stores
                const storesSnapshot = await getDocs(collection(db, 'stores'));
                const storesMap = {};
                storesSnapshot.forEach(doc => {
                    const data = doc.data();
                    storesMap[doc.id] = { 
                        name: data.storeName || doc.id,
                        orders: 0, 
                        earning: 0,
                        id: doc.id
                    };
                });
                
                // 2. Fetch All Orders
                const ordersSnapshot = await getDocs(collection(db, 'orders'));
                
                // 3. Aggregate Orders by Store ID
                ordersSnapshot.forEach(orderDoc => {
                    const orderData = orderDoc.data();
                    const storeId = orderData.storeId;
                    const totalAmount = orderData.total || 0; 
                    
                    if (storeId && storesMap[storeId]) {
                        storesMap[storeId].orders += 1;
                        // Use Math.round for stable decimal arithmetic before summing
                        storesMap[storeId].earning += Math.round(totalAmount * 100) / 100; 
                    }
                });
                
                // 4. Convert Map to Array for Rendering
                const finalAnalytics = Object.values(storesMap);
                
                // Sort by Orders descending as a default
                finalAnalytics.sort((a, b) => b.orders - a.orders);

                setStoreAnalytics(finalAnalytics);

            } catch (error) {
                console.error("Error fetching store data:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStoreData();
    }, []);

    // --- Handlers for Tooltip (Unchanged) ---
    const handleMouseMove = (e, dataPoint) => {
        const parentRect = e.currentTarget.parentElement.getBoundingClientRect();
        setTooltip({
            visible: true,
            content: dataPoint,
            x: e.clientX - parentRect.left,
            y: e.clientY - parentRect.top,
        });
    };

    const handleMouseLeave = () => {
        setTooltip({ ...tooltip, visible: false });
    };
    
    // --- JSX Rendering ---
    
    // Function to handle the actual sorting in the table view (in-memory sort)
    const handleTableSort = (key) => {
        const newAnalytics = [...storeAnalytics];
        newAnalytics.sort((a, b) => {
            let valA = a[key];
            let valB = b[key];
            
            // Convert to number for comparison if sorting by numerical values
            if (key === 'orders' || key === 'earning') {
                valA = Number(valA);
                valB = Number(valB);
            }

            // Simple alternating sort logic (defaulting to descending)
            if (valA < valB) return -1;
            if (valA > valB) return 1;
            return 0;
        });
        
        // This is simplified; you'd typically track which key is currently sorted and the direction.
        setStoreAnalytics(newAnalytics);
    };

    return (
        <div className="font-sans p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Left Column: Average Revenue Chart */}
                <div className="lg:col-span-2 bg-white shadow-lg p-6 rounded-lg">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-gray-800">Average Revenue</h3>
                        <div className="relative">
                            <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="text-gray-500 hover:text-gray-700">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                                </svg>
                            </button>
                            {isMenuOpen && (
                                <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-xl py-1 z-20 border border-gray-200">
                                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Download SVG</a>
                                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Download PNG</a>
                                    <a href="#" className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">Download CSV</a>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Chart Area */}
                    <div className="flex">
                         {/* Y-Axis Labels */}
                        <div className="flex flex-col justify-between text-right text-sm text-gray-500 pr-4 h-[300px]">
                            {yAxisLabels.map(label => <span key={label}>{label}</span>)}
                        </div>

                         {/* Chart Bars & X-Axis */}
                        <div className="w-full">
                            <div className="relative h-[300px] border-l border-b-4 border-gray-400 flex items-end justify-around" onMouseLeave={handleMouseLeave}>
                                {tooltip.visible && (
                                    <div
                                        className="absolute p-2 bg-white rounded-md shadow-lg border text-sm z-10 pointer-events-none"
                                        style={{
                                            left: `${tooltip.x}px`,
                                            top: `${tooltip.y}px`,
                                            transform: 'translate(-50%, -120%)',
                                        }}
                                    >
                                        <div className="font-bold text-orange-500 mb-2">{tooltip.content.month}</div>
                                        <div className="flex items-center space-x-2">
                                            <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                                            <span>Revenue:</span>
                                            <span className="font-semibold">${tooltip.content.revenue.toFixed(2)}</span>
                                        </div>
                                        <div className="flex items-center space-x-2 mt-1">
                                            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
                                            <span>Commission:</span>
                                            <span className="font-semibold">${tooltip.content.commission.toFixed(2)}</span>
                                        </div>
                                    </div>
                                )}
                                
                                {chartData.map((dataPoint, index) => (
                                    <div 
                                        key={index} 
                                        className="w-full h-full border-r border-gray-200 flex items-end justify-center"
                                        onMouseMove={(e) => handleMouseMove(e, dataPoint)}
                                    >
                                        {dataPoint.revenue > 0 && (
                                            <div
                                                className="w-8 border-2 border-orange-500 bg-orange-500/10"
                                                style={{ height: `${(dataPoint.revenue / 3000) * 100}%` }}
                                            ></div>
                                        )}
                                    </div>
                                ))}
                            </div>
                            
                              {/* X-Axis Labels */}
                            <div className="flex justify-around text-center text-sm text-gray-500 pt-2">
                                {chartData.map(data => <span key={data.month} className="w-full">{data.month}</span>)}
                            </div>
                        </div>
                    </div>
                    
                    {/* Legend */}
                    <div className="flex justify-center items-center space-x-6 mt-6 text-sm text-gray-600">
                        <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 rounded-full bg-orange-500"></div>
                            <span>Revenue</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-4 h-4 rounded-full bg-gray-400"></div>
                            <span>Commission</span>
                        </div>
                    </div>
                </div>

                {/* Right Column: Top Stores */}
                <div className="lg:col-span-1 bg-white shadow-lg p-6 rounded-lg">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-gray-800">Top Stores {loading ? '(Loading...)' : ''}</h3>
                        <div className="relative">
                            <select 
                                className="appearance-none bg-gray-100 border border-gray-300 text-gray-700 py-2 pl-3 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-white focus:border-gray-500 text-sm"
                                // Simplified: Direct function call for sort, not production-ready two-way binding
                                onChange={(e) => handleTableSort(e.target.value === 'orders' ? 'orders' : 'earning')}
                            >
                                <option>Filter By</option>
                                <option value="orders">By Orders</option>
                                <option value="earning">By Earning</option>
                            </select>
                            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" /></svg>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b text-sm text-gray-500 bg-gray-50">
                                    <th className="py-2 px-1 font-semibold">Store Name</th>
                                    <th className="py-2 font-semibold text-center">Orders</th>
                                    <th className="py-2 font-semibold text-right">Earning (Rev)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    <tr>
                                        <td colSpan="3" className="py-3 text-center text-gray-500">Loading store data...</td>
                                    </tr>
                                ) : (
                                    storeAnalytics.length > 0 ? (
                                        storeAnalytics.map((store) => (
                                            <tr key={store.id} className="border-b border-gray-100 text-gray-700 hover:bg-gray-50">
                                                <td className="py-3 px-1 font-medium">{store.name}</td>
                                                <td className="py-3 text-center">{store.orders}</td>
                                                <td className="py-3 text-right font-semibold">${store.earning.toFixed(2)}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="3" className="py-3 text-center text-gray-500">No stores or orders found.</td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default D2;