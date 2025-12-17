import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Plus, Edit, Trash2 } from "lucide-react";

const couponsData = [
  {
    id: 1,
    title: "Holiday Savings",
    code: "HOLIDAY40",
    createdAt: "8/6/2024 12:34 pm",
    status: true,
  },
  {
    id: 2,
    title: "Free Shipping",
    code: "FREESHIP50",
    createdAt: "8/6/2024 12:33 pm",
    status: true,
  },
  {
    id: 3,
    title: "Welcome Offer",
    code: "WELCOME15",
    createdAt: "8/6/2024 12:32 pm",
    status: true,
  },
  {
    id: 4,
    title: "New Year Discount",
    code: "NY2024",
    createdAt: "8/6/2024 12:31 pm",
    status: true,
  },
  {
    id: 5,
    title: "Summer Sale",
    code: "SUMMER20",
    createdAt: "8/6/2024 12:30 pm",
    status: true,
  },
  {
    id: 6,
    title: "Special Alert Saving 10% Off",
    code: "SPECIAL10",
    createdAt: "14/5/2024 10:27 am",
    status: false,
  },
];

const Coupons = () => {
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState(couponsData);
  const [selectedCoupons, setSelectedCoupons] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(15);
  const [searchTerm, setSearchTerm] = useState("");

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedCoupons(coupons.map((coupon) => coupon.id));
    } else {
      setSelectedCoupons([]);
    }
  };

  const handleSelectCoupon = (e, id) => {
    if (e.target.checked) {
      setSelectedCoupons([...selectedCoupons, id]);
    } else {
      setSelectedCoupons(
        selectedCoupons.filter((couponId) => couponId !== id)
      );
    }
  };

  const handleToggleStatus = (id) => {
    setCoupons((prevCoupons) =>
      prevCoupons.map((coupon) =>
        coupon.id === id ? { ...coupon, status: !coupon.status } : coupon
      )
    );
  };

  const filteredCoupons = coupons.filter(
    (coupon) =>
      coupon.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coupon.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredCoupons.slice(
    indexOfFirstItem,
    indexOfLastItem
  );

  const totalPages = Math.ceil(filteredCoupons.length / itemsPerPage);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="bg-white rounded-lg shadow p-6">
        {/* Top Row */}
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-semibold">Coupons</h1>
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate("/addcoupon")}
              className="px-4 py-2 text-orange-500 border-1 border-orange-500 cursor-pointer font-medium text-sm flex items-center space-x-2"
            >
              <Plus size={16} />
              <span>Add Coupon</span>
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
                      selectedCoupons.length === coupons.length &&
                      coupons.length > 0
                    }
                  />
                </th>
                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                  Title
                </th>
                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                  Code
                </th>
                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                  Create At
                </th>
                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-base font-medium text-gray-500 tracking-wider">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200 text-center">
              {currentItems.map((coupon) => (
                <tr key={coupon.id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      className="form-checkbox h-4 w-4 text-orange-600 transition duration-150 ease-in-out"
                      checked={selectedCoupons.includes(coupon.id)}
                      onChange={(e) => handleSelectCoupon(e, coupon.id)}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {coupon.title}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {coupon.code}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {coupon.createdAt}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        value=""
                        className="sr-only peer"
                        checked={coupon.status}
                        onChange={() => handleToggleStatus(coupon.id)}
                      />
                      <div className="w-11 h-6 bg-gray-200 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-orange-500"></div>
                    </label>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-center">
                    <div className="flex items-center justify-center space-x-2">
                      <Edit size={18} className="text-gray-500 cursor-pointer" />
                      <Trash2 size={18} className="text-red-500 cursor-pointer" />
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
    </div>
  );
};

export default Coupons;
