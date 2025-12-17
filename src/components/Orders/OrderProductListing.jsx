import React, { useState } from "react";
import { Search, Plus, ChevronLeft, ChevronRight, ChevronDown, X } from "lucide-react";

const productsData = [
  {
    id: 1,
    image: "/productimage/p1.png",
    name: "Gym Coords Set",
    price: "$15.00",
    items: "1 Item",
  },
  {
    id: 2,
    image: "/productimage/p2.png",
    name: "Mini Dress",
    price: "$14.70",
    items: "1 Item",
  },
  {
    id: 3,
    image: "/productimage/p3.png",
    name: "Tan Cargo Shorts",
    price: "$9.96",
    items: "1 Item",
  },
  {
    id: 4,
    image: "/productimage/p4.png",
    name: "Chic Mini Dress",
    price: "$9.40",
    items: "1 Item",
  },
  {
    id: 5,
    image: "/productimage/p5.png",
    name: "Boyfriend Shirts",
    price: "$10.56",
    items: "1 Item",
  },
  {
    id: 6,
    image: "/productimage/p6.png",
    name: "Crew Neck T-shirts",
    price: "$9.80",
    items: "1 Item",
  },
  {
    id: 7,
    image: "/productimage/p1.png",
    name: "Chic Denim",
    price: "$5.94",
    items: "1 Item",
  },
  {
    id: 8,
    image: "/productimage/p2.png",
    name: "Stripped Bodycon Dress",
    price: "$11.76",
    items: "1 Item",
  },
  {
    id: 9,
    image: "/productimage/p1.png",
    name: "Gym Coords Set",
    price: "$15.00",
    items: "1 Item",
  },
  {
    id: 10,
    image: "/productimage/p2.png",
    name: "Mini Dress",
    price: "$14.70",
    items: "1 Item",
  },
  {
    id: 11,
    image: "/productimage/p3.png",
    name: "Tan Cargo Shorts",
    price: "$9.96",
    items: "1 Item",
  },
  {
    id: 12,
    image: "/productimage/p4.png",
    name: "Chic Mini Dress",
    price: "$9.40",
    items: "1 Item",
  },
  {
    id: 13,
    image: "/productimage/p5.png",
    name: "Boyfriend Shirts",
    price: "$10.56",
    items: "1 Item",
  },
  {
    id: 14,
    image: "/productimage/p6.png",
    name: "Crew Neck T-shirts",
    price: "$9.80",
    items: "1 Item",
  },
  {
    id: 15,
    image: "/productimage/p1.png",
    name: "Chic Denim",
    price: "$5.94",
    items: "1 Item",
  },
  {
    id: 16,
    image: "/productimage/p2.png",
    name: "Stripped Bodycon Dress",
    price: "$11.76",
    items: "1 Item",
  },
];

const OrderProductListing = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [dropdownSearchTerm, setDropdownSearchTerm] = useState("");
  const categories = ["Time Sphere", "Vegetables & Fruits", "Virtual Games", "Watches"];

  const filteredProducts = productsData.filter((product) =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredProducts.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="bg-white p-4">
      <div className="flex items-center mb-4 space-x-4">
        <div className="relative w-1/2">
          <Search
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            placeholder="Search Here ..."
            className="pl-10 pr-4 py-2 w-full focus:outline-none"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="relative w-1/2">
          <button
            className="border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none w-full flex justify-between items-center"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <span>{selectedCategory === "" ? "Select" : selectedCategory}</span>
            <ChevronDown size={16} />
          </button>
          {isDropdownOpen && (
            <div className="absolute z-10 mt-1 w-full bg-white border border-gray-300 shadow-lg">
              <div className="relative p-2">
                <Search
                  className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400"
                  size={20}
                />
                <input
                  type="text"
                  placeholder="Search Here ..."
                  className="pl-10 pr-4 py-2 w-full focus:outline-none border border-gray-300"
                  value={dropdownSearchTerm}
                  onChange={(e) => setDropdownSearchTerm(e.target.value)}
                />
              </div>
              <div className="p-2">
                <div className="flex justify-between items-center py-2 px-3 hover:bg-gray-100 cursor-pointer"
                     onClick={() => { setSelectedCategory(""); setIsDropdownOpen(false); setDropdownSearchTerm(""); }}>
                  <span className="font-medium">All</span>
                  {selectedCategory === "" && <X size={16} className="text-gray-500" />}
                </div>
                {categories.filter(cat => cat.toLowerCase().includes(dropdownSearchTerm.toLowerCase())).map((category, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center py-2 px-3 hover:bg-gray-100 cursor-pointer"
                    onClick={() => { setSelectedCategory(category); setIsDropdownOpen(false); setDropdownSearchTerm(""); }}
                  >
                    <span>{category}</span>
                    <button className="px-3 py-1 text-orange-500 border border-orange-500 text-xs">
                      Select
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="h-[400px] overflow-y-auto custom-scrollbar pr-2">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 mb-4">
          {currentItems.map((product) => (
            <div
              key={product.id}
              className="flex flex-col relative overflow-hidden bg-white shadow-sm h-full"
            >
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-48 object-cover"
              />
              <div className="p-3 w-full text-left flex-grow">
                <h3 className="text-base font-semibold text-gray-800">
                  {product.name}
                </h3>
                <p className="text-sm text-gray-500">{product.items}</p>
              </div>
              <div className="p-3 w-full text-left flex justify-between items-center">
                  <p className="text-base font-bold text-orange-500">
                    {product.price}
                  </p>
                  <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 hover:bg-orange-500 hover:text-white cursor-pointer flex items-center justify-center space-x-1 text-sm">
                    <span>Add +</span>
                  </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <nav className="relative z-0 inline-flex" aria-label="Pagination">
          <button
            onClick={() => paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className={`mx-1 relative inline-flex items-center px-3 py-2 bg-white text-sm font-medium text-gray-500${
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

          {(() => {
            let pages = [];
            if (totalPages <= 5) {
              pages = Array.from({ length: totalPages }, (_, i) => i + 1);
            } else {
              if (currentPage <= 3) {
                pages = [1, 2, 3, "...", totalPages];
              } else if (currentPage >= totalPages - 2) {
                pages = [1, "...", totalPages - 2, totalPages - 1, totalPages];
              } else {
                pages = [1, "...", currentPage, "...", totalPages];
              }
            }
            return pages.map((page, i) =>
              page === "..." ? (
                <span
                  key={i}
                  className="mx-1 relative inline-flex items-center px-4 py-2 bg-white text-sm font-medium text-gray-500 cursor-pointer"
                >
                  ...
                </span>
              ) : (
                <button
                  key={page}
                  onClick={() => paginate(page)}
                  className={`mx-1 relative inline-flex items-center px-4 py-2 text-sm font-medium ${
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

          <button
            onClick={() => paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`mx-1 relative inline-flex items-center px-3 py-2 bg-white text-sm font-medium text-gray-500${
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
  );
};

export default OrderProductListing;
