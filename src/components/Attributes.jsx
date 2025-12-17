import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Edit, Trash2, Plus, Upload } from "lucide-react";
import ImportModal from "./ImportModal";

const attributesData = [
  {
    id: 1,
    name: "Number",
    createdAt: "9/6/2024 12:05 pm",
  },
  {
    id: 2,
    name: "ML",
    createdAt: "17/5/2024 9:01 am",
  },
  {
    id: 3,
    name: "GB",
    createdAt: "16/5/2024 9:36 am",
  },
  {
    id: 4,
    name: "License",
    createdAt: "4/5/2024 11:13 am",
  },
  {
    id: 5,
    name: "Litre",
    createdAt: "4/5/2024 11:13 am",
  },
  {
    id: 6,
    name: "Color",
    createdAt: "4/5/2024 11:13 am",
  },
  {
    id: 7,
    name: "Chest",
    createdAt: "4/5/2024 11:13 am",
  },
  {
    id: 8,
    name: "Colour",
    createdAt: "4/5/2024 11:13 am",
  },
  {
    id: 9,
    name: "Size",
    createdAt: "4/5/2024 11:13 am",
  },
  {
    id: 10,
    name: "Weight",
    createdAt: "4/5/2024 11:13 am",
  },
];

const Attributes = () => {
  const navigate = useNavigate();
  const [attributes, setAttributes] = useState(attributesData);
  const [selectedAttributes, setSelectedAttributes] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState("");
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const handleOpenImportModal = () => setIsImportModalOpen(true);
  const handleCloseImportModal = () => setIsImportModalOpen(false);

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedAttributes(attributes.map((attribute) => attribute.id));
    } else {
      setSelectedAttributes([]);
    }
  };

  const handleSelectAttribute = (e, id) => {
    if (e.target.checked) {
      setSelectedAttributes([...selectedAttributes, id]);
    } else {
      setSelectedAttributes(
        selectedAttributes.filter((attributeId) => attributeId !== id)
      );
    }
  };

  const handleDeleteSelected = () => {
    setAttributes(
      attributes.filter((attribute) => !selectedAttributes.includes(attribute.id))
    );
    setSelectedAttributes([]);
  };

  const handleDuplicateSelected = () => {
    const duplicatedAttributes = attributes
      .filter((attribute) => selectedAttributes.includes(attribute.id))
      .map((attribute) => ({
        ...attribute,
        id: Math.max(...attributes.map((a) => a.id)) + 1,
      }));
    setAttributes([...attributes, ...duplicatedAttributes]);
    setSelectedAttributes([]);
  };

  const filteredAttributes = attributes.filter(
    (attribute) =>
      attribute.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredAttributes.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const totalPages = Math.ceil(filteredAttributes.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        {/* Top Row */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-semibold">Attributes</h1>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleOpenImportModal} 
              className="px-4 py-2 border-1 border-gray-300 cursor-pointer text-gray-700 text-sm flex items-center space-x-2"
            >
              <Upload size={16} />
              <span>Import</span>
            </button>
            <button
              onClick={() => navigate("/addattribute")}
              className="px-4 py-2 text-orange-500 border-1 border-orange-500 cursor-pointer font-medium text-sm flex items-center space-x-2"
            >
              <Plus size={16} />
              <span>Add Attribute</span>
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
            {selectedAttributes.length > 0 && (
              <div className="flex space-x-2">
                <button
                  onClick={handleDeleteSelected}
                  className="px-4 py-2 text-orange-500 border-1 border-orange-500 font-medium text-md cursor-pointer"
                >
                  Delete
                </button>
              </div>
            )}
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
                <th className="px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    className="form-checkbox h-4 w-4 text-orange-600 transition duration-150 ease-in-out"
                    onChange={handleSelectAll}
                    checked={
                      selectedAttributes.length === attributes.length &&
                      attributes.length > 0
                    }
                  />
                </th>
                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                  Create At
                </th>
                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 text-center">
              {currentItems.map((attribute) => (
                <tr key={attribute.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      className="form-checkbox h-4 w-4 text-orange-600 transition duration-150 ease-in-out"
                      checked={selectedAttributes.includes(attribute.id)}
                      onChange={(e) => handleSelectAttribute(e, attribute.id)}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {attribute.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {attribute.createdAt}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <button className="text-orange-500 cursor-pointer">
                        <Edit size={18} />
                      </button>
                      <button className="text-red-600 cursor-pointer">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="mt-4 flex justify-center">
          <nav
            className="relative z-0 inline-flex rounded-md"
            aria-label="Pagination"
          >
            {/* Previous button */}
            <button
              onClick={() => paginate(currentPage - 1)}
              disabled={currentPage === 1}
              className={`mx-1 relative inline-flex items-center px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500${
                currentPage === 1
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-50 cursor-pointer"
              }`}
            >
              <svg
                className="h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>

            {/* Page numbers with ellipsis */}
            {(() => {
              let pages = [];
              if (totalPages <= 5) {
                pages = Array.from({ length: totalPages }, (_, i) => i + 1);
              } else {
                if (currentPage <= 3) {
                  pages = [1, 2, 3, "...", totalPages];
                } else if (currentPage >= totalPages - 2) {
                  pages = [
                    1,
                    "...",
                    totalPages - 2,
                    totalPages - 1,
                    totalPages,
                  ];
                } else {
                  pages = [1, "...", currentPage, "...", totalPages];
                }
              }
              return pages.map((page, i) =>
                page === "..." ? (
                  <span
                    key={i}
                    className="mx-1 relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 cursor-pointer"
                  >
                    ...
                  </span>
                ) : (
                  <button
                    key={page}
                    onClick={() => paginate(page)}
                    className={`mx-1 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium ${
                      currentPage === page
                        ? "bg-orange-500 text-white cursor-pointer"
                        : "bg-white text-gray-700 hover:bg-gray-50 cursor-pointer"
                    }`}
                  >
                    {page}
                  </button>
                )
              );
            })()}

            {/* Next button */}
            <button
              onClick={() => paginate(currentPage + 1)}
              disabled={currentPage === totalPages}
              className={`mx-1 relative inline-flex items-center px-3 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500${
                currentPage === totalPages
                  ? "opacity-50 cursor-not-allowed"
                  : "hover:bg-gray-50 cursor-pointer"
              }`}
            >
              <svg
                className="h-5 w-5"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
              >
                <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </nav>
        </div>
      </div>
      {/* Import Modal */}
      <ImportModal
        isOpen={isImportModalOpen}
        onClose={handleCloseImportModal}
      />
    </div>
  );
};

export default Attributes;
