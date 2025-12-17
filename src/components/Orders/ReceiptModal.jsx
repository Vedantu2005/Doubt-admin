// src/components/ReceiptModal.jsx

import React from 'react';
import ReceiptContent from './ReceiptContent'; // Import the dynamic content

const ReceiptModal = ({ show, onClose, orderData }) => {
    if (!show) return null;

    // Handle print action
    const handlePrint = () => {
        window.print();
    };

    return (
        // Modal overlay and container (fixed and centered)
        <div className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto relative print:max-h-full print:overflow-visible">
                
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-2xl font-bold z-50 print:hidden"
                    aria-label="Close"
                >
                    &times;
                </button>

                {/* Content */}
                <div className="p-4 sm:p-6 md:p-8">
                    <ReceiptContent orderData={orderData} />
                </div>
                
                {/* Action Buttons */}
                <div className="p-4 border-t flex justify-end gap-3 print:hidden">
                    <button 
                        onClick={onClose}
                        className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                    >
                        Close
                    </button>
                    <button 
                        onClick={handlePrint} 
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                    >
                        Print Invoice
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ReceiptModal;