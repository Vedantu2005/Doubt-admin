import React, { useState, useEffect } from "react";
import { ChevronDown, LogOut } from "lucide-react";

const Header = ({ onLogout }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [userName, setUserName] = useState("User");

  useEffect(() => {
    const storedName = localStorage.getItem("userName");
    if (storedName) setUserName(storedName);
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <header className="bg-white shadow-sm h-16 flex items-center px-4 justify-end relative">
      <div
        className="flex items-center space-x-2 cursor-pointer"
        onClick={toggleDropdown}
      >
        <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-700 font-semibold">
          {userName?.trim().charAt(0).toUpperCase() || "U"}
        </div>
        <div className="flex flex-col text-sm">
          <span className="font-semibold text-gray-800">{userName}</span>
          <span className="text-gray-500">Admin</span> {/* optional role */}
        </div>
        <ChevronDown
          className={`text-gray-600 transition-transform duration-200 ${
            isDropdownOpen ? "rotate-180" : ""
          }`}
          size={16}
        />
      </div>

      {/* Dropdown Menu */}
      {isDropdownOpen && (
        <div className="absolute top-14 right-4 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50">
          <button
            onClick={onLogout}
            className="w-full text-left cursor-pointer flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            <LogOut className="mr-2 h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      )}
    </header>
  );
};

export default Header;
