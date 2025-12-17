import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
    Home,
    Users,
    Package,
    Plus,
    LayoutGrid,
    Tag,
    Box,
    BookOpen,
    Key,
    Store,
    ShoppingCart,
    Image,
    ChevronDown,
    ChevronUp,
    Minus,
    FileText,
    Percent,
    Truck,
    DollarSign,
    CreditCard,
    RefreshCw,
    Star,
    HelpCircle,
    Bell,
    Settings,
    Clock,
    MessageSquare, // Improved icon for reviews
} from "lucide-react";

const Sidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    
    // Dropdown States
    const [isProductsOpen, setIsProductsOpen] = useState(
        location.pathname.startsWith("/products") ||
        location.pathname === "/addproduct" ||
        location.pathname === "/allproducts" ||
        location.pathname === "/attributes" ||
        location.pathname === "/tags"
    );
    const [isUsersOpen, setIsUsersOpen] = useState(
        location.pathname.startsWith("/users")
    );
    const [isStoresOpen, setIsStoresOpen] = useState(
        location.pathname.startsWith("/stores")
    );
    const [isOrdersOpen, setIsOrdersOpen] = useState(
        location.pathname.startsWith("/orders")
    );
    const [isCustomersOpen, setIsCustomersOpen] = useState(
        location.pathname.startsWith("/customers")
    );

    const handleToggle = (setter, currentState) => {
        setter(!currentState);
    };

    const handleMenuItemClick = (path, e) => {
        e.preventDefault();
        navigate(path);
    };

    const activeClass = "text-orange-400 bg-[#4c4c4c]";
    const inactiveClass = "text-gray-300 hover:bg-[#4c4c4c]";

    return (
        <div className="w-72 bg-[#222] text-gray-100 h-screen flex flex-col">
            <div className="flex items-center justify-center h-16 bg-[#222] border-b border-[#333]">
                <span className="text-2xl font-bold text-orange-500">M</span>
                <span className="text-2xl font-bold">ultikart</span>
                <LayoutGrid className="ml-4 text-gray-400" size={20} />
            </div>

            <nav className="flex-1 px-2 py-4 space-y-2 overflow-y-auto custom-scrollbar">
                {/* Dashboard */}
                <a
                    href="/"
                    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${location.pathname === "/" ? activeClass : inactiveClass}`}
                    onClick={(e) => handleMenuItemClick("/", e)}
                >
                    <Home className="mr-3" size={20} />
                    Dashboard
                </a>

                {/* Users Dropdown */}
                <div>
                    <button
                        className={`flex items-center w-full px-4 py-2 rounded-lg transition-colors ${location.pathname.startsWith("/users") ? "text-orange-400" : inactiveClass}`}
                        onClick={() => handleToggle(setIsUsersOpen, isUsersOpen)}
                    >
                        <Users className="mr-3" size={20} />
                        Users
                        {isUsersOpen ? <Minus className="ml-auto" size={16} /> : <Plus className="ml-auto" size={16} />}
                    </button>
                    {isUsersOpen && (
                        <div className="ml-8 mt-1 space-y-1 border-l border-[#4c4c4c]">
                            <a href="/users/add" className={`block px-4 py-2 text-sm ${location.pathname === "/users/add" ? "text-orange-400" : "text-gray-400 hover:text-white"}`} onClick={(e) => handleMenuItemClick("/users/add", e)}>Add User</a>
                            <a href="/users/all" className={`block px-4 py-2 text-sm ${location.pathname === "/users/all" ? "text-orange-400" : "text-gray-400 hover:text-white"}`} onClick={(e) => handleMenuItemClick("/users/all", e)}>All Users</a>
                            <a href="/users/roles" className={`block px-4 py-2 text-sm ${location.pathname === "/users/roles" ? "text-orange-400" : "text-gray-400 hover:text-white"}`} onClick={(e) => handleMenuItemClick("/users/roles", e)}>Roles</a>
                        </div>
                    )}
                </div>

                {/* Customers */}
                <div>
                    <button
                        className={`flex items-center w-full px-4 py-2 rounded-lg transition-colors ${location.pathname.startsWith("/customers") ? "text-orange-400" : inactiveClass}`}
                        onClick={() => handleToggle(setIsCustomersOpen, isCustomersOpen)}
                    >
                        <Users className="mr-3" size={20} />
                        Customers
                        {isCustomersOpen ? <Minus className="ml-auto" size={16} /> : <Plus className="ml-auto" size={16} />}
                    </button>
                    {isCustomersOpen && (
                        <div className="ml-8 mt-1 space-y-1 border-l border-[#4c4c4c]">
                            <a href="/customers/all" className={`block px-4 py-2 text-sm ${location.pathname === "/customers/all" ? "text-orange-400" : "text-gray-400 hover:text-white"}`} onClick={(e) => handleMenuItemClick("/customers/all", e)}>All Customers</a>
                        </div>
                    )}
                </div>

                {/* Products Dropdown */}
                <div>
                    <button
                        className={`flex items-center w-full px-4 py-2 rounded-lg transition-colors ${location.pathname.startsWith("/products") || location.pathname === "/addproduct" ? "text-orange-400" : inactiveClass}`}
                        onClick={() => handleToggle(setIsProductsOpen, isProductsOpen)}
                    >
                        <Package className="mr-3" size={20} />
                        Products
                        {isProductsOpen ? <Minus className="ml-auto" size={16} /> : <Plus className="ml-auto" size={16} />}
                    </button>
                    {isProductsOpen && (
                        <div className="ml-8 mt-1 space-y-1 border-l border-[#4c4c4c]">
                            <a href="/addproduct" className="block px-4 py-2 text-sm text-gray-400 hover:text-white" onClick={(e) => handleMenuItemClick("/addproduct", e)}>Add Product</a>
                            <a href="/allproducts" className="block px-4 py-2 text-sm text-gray-400 hover:text-white" onClick={(e) => handleMenuItemClick("/allproducts", e)}>All Products</a>
                            <a href="/products/categories" className="block px-4 py-2 text-sm text-gray-400 hover:text-white" onClick={(e) => handleMenuItemClick("/products/categories", e)}>Categories</a>
                        </div>
                    )}
                </div>

                {/* Orders */}
                <div>
                    <button
                        className={`flex items-center w-full px-4 py-2 rounded-lg transition-colors ${location.pathname.startsWith("/orders") ? "text-orange-400" : inactiveClass}`}
                        onClick={() => handleToggle(setIsOrdersOpen, isOrdersOpen)}
                    >
                        <ShoppingCart className="mr-3" size={20} />
                        Orders
                        {isOrdersOpen ? <Minus className="ml-auto" size={16} /> : <Plus className="ml-auto" size={16} />}
                    </button>
                    {isOrdersOpen && (
                        <div className="ml-8 mt-1 space-y-1 border-l border-[#4c4c4c]">
                            <a href="/orders/all" className="block px-4 py-2 text-sm text-gray-400 hover:text-white" onClick={(e) => handleMenuItemClick("/orders/all", e)}>All Orders</a>
                            <a href="/orders/create" className="block px-4 py-2 text-sm text-gray-400 hover:text-white" onClick={(e) => handleMenuItemClick("/orders/create", e)}>Create Order</a>
                        </div>
                    )}
                </div>

                {/* 🕒 Business Hours (New) */}
                <a
                    href="/business-hours"
                    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${location.pathname === "/business-hours" ? activeClass : inactiveClass}`}
                    onClick={(e) => handleMenuItemClick("/business-hours", e)}
                >
                    <Clock className="mr-3" size={20} />
                    Business Hours
                </a>

                {/* ⭐ Reviews (Updated for Approval System) */}
                <a
                    href="/reviews"
                    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${location.pathname === "/reviews" ? activeClass : inactiveClass}`}
                    onClick={(e) => handleMenuItemClick("/reviews", e)}
                >
                    <Star className="mr-3" size={20} />
                    Product Reviews
                </a>

                {/* Shipping */}
                <a
                    href="/shipping"
                    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${location.pathname === "/shipping" ? activeClass : inactiveClass}`}
                    onClick={(e) => handleMenuItemClick("/shipping", e)}
                >
                    <Truck className="mr-3" size={20} />
                    Shipping
                </a>

                {/* Coupons */}
                <a
                    href="/coupons"
                    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${location.pathname === "/coupons" ? activeClass : inactiveClass}`}
                    onClick={(e) => handleMenuItemClick("/coupons", e)}
                >
                    <DollarSign className="mr-3" size={20} />
                    Coupons
                </a>

                {/* Refund */}
                <a
                    href="/refund"
                    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${location.pathname === "/refund" ? activeClass : inactiveClass}`}
                    onClick={(e) => handleMenuItemClick("/refund", e)}
                >
                    <RefreshCw className="mr-3" size={20} />
                    Refunds
                </a>

                {/* Settings */}
                <a
                    href="/settings"
                    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${location.pathname === "/settings" ? activeClass : inactiveClass}`}
                    onClick={(e) => handleMenuItemClick("/settings", e)}
                >
                    <Settings className="mr-3" size={20} />
                    Settings
                </a>
            </nav>
        </div>
    );
};

export default Sidebar;