// src/components/OrderDetails.jsx

import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Package, Truck, CheckCircle, Clock } from "lucide-react";
// Import the modal component that now contains the dynamic invoice content
import ReceiptModal from "./ReceiptModal"; 
import { db } from "../../firebase";

import { 
    doc, 
    getDoc, 
    getDocs, 
    collection, 
    query, 
    where, 
    updateDoc, 
} from "firebase/firestore";

const OrderDetails = () => {
    const { id } = useParams();
    const [orderStatus, setOrderStatus] = useState("Pending");
    const [showReceiptModal, setShowReceiptModal] = useState(false);
    const [orderData, setOrderData] = useState(null);

    const [trackingCarrier, setTrackingCarrier] = useState("");
    const [trackingNumber, setTrackingNumber] = useState("");

    const statusSteps = [
        { name: "Pending", icon: Clock },
        { name: "Processing", icon: Package },
        { name: "Shipped", icon: Package },
        { name: "Out for delivery", icon: Truck },
        { name: "Delivered", icon: CheckCircle },
    ];

    const currentStepIndex = statusSteps.findIndex(
        (step) => step.name === orderStatus
    );

    useEffect(() => {
        const fetchOrderData = async () => {
            try {
                const orderRef = doc(db, "orders", id);
                const orderSnap = await getDoc(orderRef);

                if (!orderSnap.exists()) {
                    setOrderData(null);
                    return;
                }

                const order = orderSnap.data();
                setOrderStatus(order.status || "Pending");

                setTrackingCarrier(order.carrier || "");
                setTrackingNumber(order.trackingNumber || "");

                // 1. Fetch Items from the Subcollection
                const itemsCollectionRef = collection(db, "orders", id, "items");
                const itemsSnapshot = await getDocs(itemsCollectionRef);
                
                const productsData = [];
                let calculatedSubtotal = 0; // Use a distinct name for calculation

                itemsSnapshot.forEach((docSnap) => {
                    const item = docSnap.data();
                    const price = item.salePrice || item.price || 0;
                    const quantity = item.quantity || 1;
                    
                    productsData.push({
                        ...item,
                        id: docSnap.id,
                        price: price,
                        quantity: quantity,
                        title: item.name || item.title || "Product", // Added item.title fallback
                        image: item.image || item.imageUrl, // Added image URL fallback
                    });
                    
                    calculatedSubtotal += price * quantity;
                });
                
                // 2. Fetch Customer Data
                let customerData = {};
                if (order.userId) {
                    const customerRef = doc(db, "users", order.userId);
                    const customerSnap = await getDoc(customerRef);
                    if (customerSnap.exists()) {
                        customerData = customerSnap.data();
                    }
                }

                // Fallback: Query by email if userId is missing but email is present
                if (!customerData.email && order.customerEmail) {
                    const q = query(
                        collection(db, "users"),
                        where("email", "==", order.customerEmail)
                    );
                    const querySnap = await getDocs(q);
                    if (!querySnap.empty) {
                        customerData = querySnap.docs[0].data();
                    }
                }

                // 3. Set the Final Order Data
                const shipping = order.shippingCost || order.shipping || 0;
                const tax = order.tax || 0;
                
                // Use order.total if provided, otherwise calculate
                const finalTotal = order.total || (calculatedSubtotal + shipping + tax);

                setOrderData({
                    orderNumber: order.orderId || "#" + id.slice(0, 6).toUpperCase(),
                    orderDate: order.createdAt?.seconds
                        ? new Date(order.createdAt.seconds * 1000).toLocaleDateString()
                        : "N/A",
                    storeName: order.storeName || order.storeId || "N/A",
                    storeId: order.storeId || "N/A",
                    customer: {
                        name:
                            customerData.username ||
                            `${customerData.firstName || ""} ${customerData.lastName || ""}`.trim() ||
                            order.customerName || // Added fallback from order doc
                            "Unknown",
                        email: order.email || customerData.email || order.customerEmail || "N/A",
                        phone: customerData.phone || customerData.mobile || "N/A",
                        // Ensure address details are strings for display
                        billingAddress: order.billingAddress?.details || order.billingAddress || "N/A",
                        shippingAddress: order.shippingAddress?.details || order.shippingAddress || "N/A",
                        deliverySlot: order.deliverySlot || "N/A",
                        paymentMode: order.paymentMethod || "N/A",
                    },
                    products: productsData,
                    pricing: {
                        subtotal: calculatedSubtotal,
                        shipping: shipping,
                        tax: tax,
                        total: finalTotal, 
                    },
                    refundStatus: order.refundStatus || "Not Refunded",
                });
            } catch (error) {
                console.error("🔥 Error fetching order details:", error);
                setOrderData({}); // Set to empty object to show data structure but with errors
            }
        };

        if (id) fetchOrderData();
    }, [id]);

    // Update order status in Firestore
    const handleStatusChange = async (e) => {
        const newStatus = e.target.value;
        setOrderStatus(newStatus);

        try {
            const orderRef = doc(db, "orders", id);
            await updateDoc(orderRef, { status: newStatus });
        } catch (error) {
            console.error("❌ Error updating status:", error);
            alert("Failed to update status. Try again.");
            setOrderStatus(orderData.status || "Pending"); // Revert status on failure
        }
    };

    // Save tracking info
    const saveTrackingInfo = async () => {
        if (!trackingCarrier && !trackingNumber) {
            alert("Please enter a Carrier or Tracking Number.");
            return;
        }
        try {
            const orderRef = doc(db, "orders", id);
            await updateDoc(orderRef, {
                carrier: trackingCarrier,
                trackingNumber: trackingNumber,
            });
            alert("Tracking info updated successfully!");
        } catch (error) {
            console.error("❌ Error updating tracking info:", error);
            alert("Failed to update tracking info.");
        }
    };

    // Refund order
    const handleRefund = async () => {
        if (!window.confirm(`Are you sure you want to refund order ${orderData.orderNumber}?`)) return;

        try {
            const orderRef = doc(db, "orders", id);
            await updateDoc(orderRef, { refundStatus: "Refunded" });
            setOrderData((prev) => ({ ...prev, refundStatus: "Refunded" }));
            alert("Order refunded successfully!");
        } catch (error) {
            console.error("❌ Error refunding order:", error);
            alert("Failed to refund order.");
        }
    };

    if (!orderData) return <div className="p-6">Loading order details...</div>;

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-3xl font-bold text-black mb-6">Order Details</h1>

                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Left Column (Status Bar and Products) */}
                    <div className="lg:col-span-3 space-y-6">
                        {/* Status Progress Bar */}
                        <div className="flex items-center justify-between relative">
                            {/* Line connecting the steps */}
                            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200" />
                            <div
                                className="absolute top-1/2 left-0 h-0.5 bg-orange-300 transition-all duration-500"
                                style={{ width: `${(currentStepIndex / (statusSteps.length - 1)) * 100}%` }}
                            />
                            
                            {statusSteps.map((step, index) => {
                                const isActive = index === currentStepIndex;
                                const isCompleted = index < currentStepIndex;
                                const Icon = step.icon; // Use capitalized name for component
                                return (
                                    <React.Fragment key={step.name}>
                                        <div className="flex flex-col items-center w-1/5 relative z-10">
                                            <div
                                                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                                                    isActive 
                                                        ? "bg-orange-600 border-orange-600" 
                                                        : isCompleted 
                                                            ? "bg-orange-500 border-orange-500" 
                                                            : "bg-white border-gray-300"
                                                }`}
                                            >
                                                <Icon
                                                    size={20}
                                                    className={`${
                                                        isCompleted || isActive ? "text-white" : "text-gray-500"
                                                    }`}
                                                />
                                            </div>
                                            <span
                                                className={`mt-2 text-center text-xs font-medium ${
                                                    isActive ? "text-orange-600 font-bold" : "text-gray-700"
                                                }`}
                                            >
                                                {step.name}
                                            </span>
                                        </div>
                                    </React.Fragment>
                                );
                            })}
                        </div>

                        {/* Order Details */}
                        <div className="bg-white border border-gray-200 p-6 space-y-6 mt-10 rounded-lg">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-xl font-semibold text-gray-900">
                                    Order Number: {orderData.orderNumber}
                                </h2>
                                <select
                                    value={orderStatus}
                                    onChange={handleStatusChange}
                                    className="border border-gray-300 px-3 py-2 text-sm rounded-lg"
                                >
                                    {statusSteps.map((step) => (
                                        <option key={step.name} value={step.name}>
                                            {step.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Product Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead>
                                        <tr className="border-b border-gray-200 bg-gray-50">
                                            <th className="text-left py-3 px-4">Image</th>
                                            <th className="text-left py-3 px-4">Name</th>
                                            <th className="text-left py-3 px-4">Price</th>
                                            <th className="text-left py-3 px-4">Quantity</th>
                                            <th className="text-left py-3 px-4">Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {orderData.products.length > 0 ? (
                                            orderData.products.map((product, index) => (
                                                <tr key={index} className="border-b hover:bg-gray-50">
                                                    <td className="py-4 px-4">
                                                        <img
                                                            src={product.image || "/default.jpg"}
                                                            alt={product.title}
                                                            className="w-16 h-16 object-cover rounded-md"
                                                        />
                                                    </td>
                                                    <td className="py-4 px-4">{product.title}</td>
                                                    <td className="py-4 px-4">${product.price.toFixed(2)}</td>
                                                    <td className="py-4 px-4">{product.quantity}</td>
                                                    <td className="py-4 px-4 font-medium">
                                                        {(product.price * product.quantity).toFixed(2)}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="5" className="py-4 px-4 text-center text-gray-500">
                                                    No product details found in the subcollection.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            {/* Tracking Info */}
                            <div className="mt-6 p-4 bg-gray-50 border rounded space-y-3">
                                <h3 className="font-semibold text-gray-700 mb-2">Tracking Info</h3>
                                <div>
                                    <label className="font-medium text-gray-600">Carrier:</label>
                                    <input
                                        type="text"
                                        value={trackingCarrier}
                                        onChange={(e) => setTrackingCarrier(e.target.value)}
                                        placeholder="Enter carrier"
                                        className="mt-1 w-full border border-gray-300 px-3 py-2 rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="font-medium text-gray-600">Tracking Number:</label>
                                    <input
                                        type="text"
                                        value={trackingNumber}
                                        onChange={(e) => setTrackingNumber(e.target.value)}
                                        placeholder="Enter tracking number"
                                        className="mt-1 w-full border border-gray-300 px-3 py-2 rounded-lg"
                                    />
                                </div>
                                <button
                                    onClick={saveTrackingInfo}
                                    className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                >
                                    Save Tracking Info
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Right Column */}
                    <div className="lg:col-span-1 space-y-6">
                        
                        {/* Store Details */}
                        <div className="bg-white border border-gray-200 p-4 rounded-lg">
                            <h3 className="text-xl font-bold text-black mb-4">Store Details</h3>
                            <div className="space-y-2 text-sm">
                                <div>
                                    <span className="font-medium">Store Name:</span> 
                                    <div className="font-semibold">{orderData.storeName || 'N/A'}</div>
                                </div>
                                <div>
                                    <span className="font-medium">Store ID:</span> 
                                    <div className="text-gray-600">{orderData.storeId || 'N/A'}</div>
                                </div>
                            </div>
                        </div>

                        {/* Summary */}
                        <div className="bg-white border border-gray-200 p-4 rounded-lg">
                            <h3 className="text-xl font-bold text-black mb-4">Summary</h3>
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between"><span>Subtotal:</span><span>${orderData.pricing.subtotal.toFixed(2)}</span></div>
                                <div className="flex justify-between"><span>Shipping:</span><span>${orderData.pricing.shipping.toFixed(2)}</span></div>
                                <div className="flex justify-between"><span>Tax:</span><span>${orderData.pricing.tax.toFixed(2)}</span></div>
                                <div className="border-t pt-3 mt-3 font-semibold text-lg flex justify-between"><span>Total:</span><span>${orderData.pricing.total.toFixed(2)}</span></div>
                            </div>
                        </div>

                        {/* Consumer Details */}
                        <div className="bg-white border border-gray-200 p-4 rounded-lg">
                            <h3 className="text-xl font-bold text-black mb-4">Consumer Details</h3>
                            <div className="space-y-3 text-sm">
                                <div><span className="font-medium">Name:</span> <div>{orderData.customer.name}</div></div>
                                <div><span className="font-medium">Email:</span> <div>{orderData.customer.email}</div></div>
                                <div><span className="font-medium">Phone:</span> <div>{orderData.customer.phone}</div></div>
                                <div><span className="font-medium">Billing Address:</span> <div>{orderData.customer.billingAddress}</div></div>
                                <div><span className="font-medium">Shipping Address:</span> <div>{orderData.customer.shippingAddress}</div></div>
                                <div><span className="font-medium">Delivery Slot:</span> <div>{orderData.customer.deliverySlot}</div></div>
                                <div><span className="font-medium">Payment Mode:</span> <div>{orderData.customer.paymentMode}</div></div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="bg-white border border-gray-200 p-4 mt-4 rounded-lg space-y-3">
                            <button
                                className="w-full px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                                onClick={() => setShowReceiptModal(true)}
                            >
                                View/Print Receipt
                            </button>
                            
                            <h3 className="text-lg font-semibold border-t pt-3 mt-3">Refund Status</h3>
                            <div className="flex flex-col gap-2">
                                <span>Status: <strong>{orderData.refundStatus}</strong></span>
                                {orderData.refundStatus !== "Refunded" && (
                                    <button
                                        className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                                        onClick={handleRefund}
                                    >
                                        Refund Order
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Receipt Modal (now imports ReceiptContent) */}
                <ReceiptModal
                    show={showReceiptModal}
                    onClose={() => setShowReceiptModal(false)}
                    orderData={orderData}
                />
            </div>
        </div>
    );
};

export default OrderDetails;