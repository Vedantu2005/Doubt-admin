// src/components/ReceiptContent.jsx

import React from 'react';

const getAddressString = (address) => {
    // Safely extracts address details, assuming it might be a string or an object with a 'details' field
    if (!address) return 'N/A';
    if (typeof address === 'object' && address.details) return address.details;
    return address; 
};

const ReceiptContent = ({ orderData }) => {
    if (!orderData) return <div className="p-4 text-center">Loading invoice data...</div>;

    const { 
        orderNumber, 
        orderDate, 
        customer, 
        products, 
        pricing,
        storeName,
    } = orderData;
    
    // Preparation for Delivery/Pickup Section
    // deliverySlot example: "November 23, 2025 11:00 am" -> [date, time]
    const deliverySlotParts = customer.deliverySlot && customer.deliverySlot !== 'N/A' 
        ? customer.deliverySlot.split(' ') 
        : [];
    
    const pickupDate = deliverySlotParts.length > 1 ? deliverySlotParts.slice(0, -1).join(' ') : 'N/A';
    const pickupTime = deliverySlotParts.length > 1 ? deliverySlotParts[deliverySlotParts.length - 1] : 'N/A';
    
    const itemsToPickup = products.map(p => `${p.title} × ${p.quantity}`).join(', ');

    return (
        <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
            {/* Header */}
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
                Boxcar Donuts Advance Orders - 
                {/* {storeName || "Store Advance Orders"} */}
            </h1>
            
            {/* Invoice Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8 text-sm md:text-base">
                <div>
                    <p className="text-gray-600">
                        <span className="font-semibold">Order ID: </span> {orderNumber}
                    </p>
                    <p className="text-gray-600">
                        <span className="font-semibold">Order Date:</span> {orderDate}
                    </p>
                </div>
            </div>

            {/* Billing and Shipping Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div>
                    <h3 className="font-bold text-gray-800 mb-2">Customer Name</h3>
                    <p className="text-gray-700">{customer.name}</p>
                </div>
                <div>
                    <h3 className="font-bold text-gray-800 mb-2">Billing Address</h3>
                    <p className="text-gray-700 whitespace-pre-line">{getAddressString(customer.billingAddress)}</p>
                </div>
                <div>
                    <h3 className="font-bold text-gray-800 mb-2">Shipping/Delivery Address</h3>
                    <p className="text-gray-700 whitespace-pre-line">{getAddressString(customer.shippingAddress)}</p>
                </div>
            </div>

            {/* Message */}
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-8 print:hidden">
                <p className="text-gray-800 text-sm md:text-base">
                    Thank you for your order! This serves as your receipt.
                </p>
            </div>

            {/* Products Table */}
            <div className="overflow-x-auto mb-8">
                <table className="w-full text-sm md:text-base">
                    <thead>
                        <tr className="bg-gray-800 text-white">
                            <th className="px-4 py-3 text-left font-semibold">Product</th>
                            <th className="px-4 py-3 text-center font-semibold">Quantity</th>
                            <th className="px-4 py-3 text-right font-semibold">Unit Price</th>
                            <th className="px-4 py-3 text-right font-semibold">Line Total</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.length > 0 ? (
                            products.map((product, idx) => (
                                <tr key={idx} className="border-b border-gray-200 hover:bg-gray-50">
                                    <td className="px-4 py-3 text-gray-800">{product.title}</td>
                                    <td className="px-4 py-3 text-center text-gray-800">{product.quantity}</td>
                                    <td className="px-4 py-3 text-right text-gray-800">${product.price.toFixed(2)}</td>
                                    <td className="px-4 py-3 text-right text-gray-800">${(product.price * product.quantity).toFixed(2)}</td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="4" className="px-4 py-3 text-center text-gray-500">No products found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div></div>
                <div className="space-y-2 text-sm md:text-base">
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                        <span className="font-semibold text-gray-800">Subtotal:</span>
                        <span className="text-gray-800">${pricing.subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                        <span className="font-semibold text-gray-800">Shipping:</span>
                        <span className="text-gray-800">${pricing.shipping.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                        <span className="font-semibold text-gray-800">Tax:</span>
                        <span className="text-gray-800">${pricing.tax.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between border-b border-gray-200 pb-2">
                        <span className="font-semibold text-gray-800">Payment Method:</span>
                        <span className="text-gray-800">{customer.paymentMode}</span>
                    </div>
                    <div className="flex justify-between bg-gray-100 p-2 rounded font-bold text-lg">
                        <span className="text-gray-800">Total:</span>
                        <span className="text-gray-800">${pricing.total.toFixed(2)}</span>
                    </div>
                </div>
            </div>

            {/* Delivery/Pickup Section */}
            {(pickupDate !== 'N/A' || customer.shippingAddress !== 'N/A') && (
                <div className="border-t-2 border-gray-300 pt-8">
                    <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">Delivery/Pickup Details</h2>
                    
                    <div className="space-y-3 text-sm md:text-base mb-6">
                        <div className="flex flex-col md:flex-row md:items-start">
                            <span className="font-semibold text-gray-800 md:w-40">Delivery Slot:</span>
                            <span className="text-gray-700">{customer.deliverySlot}</span>
                        </div>
                        <div className="flex flex-col md:flex-row md:items-start">
                            <span className="font-semibold text-gray-800 md:w-40">Date:</span>
                            <span className="text-gray-700">{pickupDate}</span>
                        </div>
                        <div className="flex flex-col md:flex-row md:items-start">
                            <span className="font-semibold text-gray-800 md:w-40">Time:</span>
                            <span className="text-gray-700">{pickupTime}</span>
                        </div>
                        <div className="flex flex-col md:flex-row md:items-start">
                            <span className="font-semibold text-gray-800 md:w-40">Items:</span>
                            <span className="text-gray-700">{itemsToPickup}</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Customer Contact Details */}
            <div className="border-t-2 border-gray-300 pt-8">
                <h2 className="text-2xl md:text-3xl font-bold text-gray-800 mb-6">Customer Contact</h2>
                
                <div className="space-y-3 text-sm md:text-base">
                    <div className="flex flex-col md:flex-row md:items-start">
                        <span className="font-semibold text-gray-800 md:w-40">Email:</span>
                        <a href={`mailto:${customer.email}`} className="text-blue-600 hover:underline">{customer.email}</a>
                    </div>
                    <div className="flex flex-col md:flex-row md:items-start">
                        <span className="font-semibold text-gray-800 md:w-40">Phone:</span>
                        <a href={`tel:${customer.phone}`} className="text-blue-600 hover:underline">{customer.phone}</a>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ReceiptContent;