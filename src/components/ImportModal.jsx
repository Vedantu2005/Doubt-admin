import React from 'react';
import { X, UploadCloud } from 'lucide-react';

const ImportModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/20 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white shadow-xl w-full max-w-6xl mx-auto p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Insert Media</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 cursor-pointer">
            <X size={24} />
          </button>
        </div>
        <div className="border-2 border-dashed border-orange-300 p-8 text-center mb-4">
          <UploadCloud size={48} className="mx-auto text-gray-400 mb-4" />
          <p className="text-gray-700 text-lg mb-2">Drop Files Here, Paste</p>
          <p className="text-gray-500 mb-4">Or</p>
          <button className="text-orange-500 font-semibold hover:underline cursor-pointer">Browse Files</button>
          <input type="file" className="hidden" /> {/* Hidden file input */}
        </div>
        <p className="text-sm text-gray-600 mb-4">
          *Please download the example CSV file from <a href="#" className="text-orange-500 hover:underline">Here</a> and please ensure you <a href="#" className="text-orange-500 hover:underline">read the instructions</a>
        </p>
        <div className="flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-orange-500 text-white text-sm hover:bg-orange-600 cursor-pointer"
          >
            Insert Media
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImportModal;
