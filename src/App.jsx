import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AddProductForm from './components/Product/AddProductForm';
import AllProducts from './components/Product/AllProducts';
import Attributes from './components/Attributes';
import Tags from './components/Tags';

import Users from './components/User/Users';
import Roles from './components/User/Roles';
import AddUserForm from './components/User/AddUserForm';
import EditUserForm from './components/User/EditUserForm';

import AddAttributeForm from './components/AddAttributeForm';
import AddTagForm from './components/AddTagForm';
import AddRoleForm from './components/AddRoleForm';
import ProductListingCategories from './components/ProductListingCategories';
import SubCategories from './components/SubCategories';
import AddSubCategoryForm from './components/AddSubCategoryForm';
import AllCustomers from "./components/Customer/AllCustomers";
import UserProfile from './components/Customer/UserProfile';

import Coupons from "./components/Coupons/Coupons";
import AddCouponForm from './components/Coupons/AddCouponForm';
import EditCouponForm from "./components/Coupons/EditCouponForm";

import AllOrders from "./components/Orders/AllOrders";
import CreateOrder from "./components/Orders/CreateOrder";
import OrderDetails from "./components/Orders/OrderDetails";

import Shipping from "./components/Shipping/Shipping";
import ShippingCountryDetails from "./components/Shipping/ShippingCountryDetails";

import AllStores from "./components/Store/AllStores";
import AddStore from "./components/Store/AddStore";
import EditStore from "./components/Store/EditStore";

import EditProduct from "./components/Product/EditProduct";
import Dashboard from './components/Dashboard';
import Login from './components/Login';

import BusinessHours from './components/BusinessHours';
import Reviews from './components/reviews'; 
import './App.css';

function App() {
    // Load isAuthenticated from localStorage on first render
    const [isAuthenticated, setIsAuthenticated] = useState(() => {
        return localStorage.getItem("isAuthenticated") === "true";
    });

    const handleLoginSuccess = () => {
        setIsAuthenticated(true);
        localStorage.setItem("isAuthenticated", "true");
    };

    const handleLogout = () => {
        setIsAuthenticated(false);
        localStorage.removeItem("isAuthenticated");
        localStorage.removeItem("userName"); // ✅ clear name
    };


    return (
        <Router>
            {!isAuthenticated ? (
                <Routes>
                    <Route path="/login" element={<Login onLoginSuccess={handleLoginSuccess} />} />
                    <Route path="*" element={<Navigate to="/login" />} />
                </Routes>
            ) : (
                <div className="flex h-screen bg-gray-100">
                    <Sidebar />
                    <div className="flex-1 flex flex-col overflow-hidden">
                        <Header onLogout={handleLogout} />
                        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
                            <Routes>
                                <Route path="/" element={<Dashboard />} />

                                {/* Store Management Routes */}
                                <Route path="/stores/all" element={<AllStores />} />
                                <Route path="/stores/add" element={<AddStore />} />
                                <Route path="/stores/edit/:id" element={<EditStore />} />

                                {/* Product Management Routes */}
                                <Route path="/addproduct" element={<AddProductForm />} />
                                <Route path="/allproducts" element={<AllProducts />} />
                                <Route path="/attributes" element={<Attributes />} />
                                <Route path="/tags" element={<Tags />} />
                                <Route path="/edit-product/:id" element={<EditProduct />} />

                                {/* User & Role Routes */}
                                <Route path="/users/all" element={<Users />} />
                                <Route path="/users/edit/:id" element={<EditUserForm />} />
                                <Route path="/users/roles" element={<Roles />} />
                                <Route path="/users/add" element={<AddUserForm />} />

                                {/* Form Routes */}
                                <Route path="/addattribute" element={<AddAttributeForm />} />
                                <Route path="/addtag" element={<AddTagForm />} />
                                <Route path="/addrole" element={<AddRoleForm />} />

                                {/* Category & Subcategory Routes */}
                                <Route path="/products/categories" element={<ProductListingCategories />} />
                                <Route path="/products/subcategories" element={<SubCategories />} />
                                <Route path="/addsubcategory" element={<AddSubCategoryForm />} />

                                {/* Customer Routes */}
                                <Route path="/customers/all" element={<AllCustomers />} />
                                <Route path="/users/:id" element={<UserProfile />} />

                                {/* Coupon Routes */}
                                <Route path="/coupons" element={<Coupons />} />
                                <Route path="/addcoupon" element={<AddCouponForm />} />
                                <Route path="/editcoupon/:couponId" element={<EditCouponForm />} />

                                {/* Order Routes */}
                                <Route path="/orders/all" element={<AllOrders />} />
                                <Route path="/orders/create" element={<CreateOrder />} />
                                <Route path="/orders/:id" element={<OrderDetails />} />

                                {/* Shipping Routes */}
                                <Route path="/shipping" element={<Shipping />} />
                                <Route path="/shipping/:countryName" element={<ShippingCountryDetails />} />

                                {/* BUSINESS HOURS ROUTE */}
                                <Route path="/business-hours" element={<BusinessHours />} />

                                {/* REVIEWS APPROVAL ROUTE */}
                                <Route path="/reviews" element={<Reviews />} /> {/* 👈 Add this route */}

                                {/* Auth Redirects */}
                                <Route path="/login" element={<Navigate to="/" />} />
                                <Route path="*" element={<Navigate to="/" />} />
                            </Routes>
                        </main>
                    </div>
                </div>
            )}
        </Router>
    );
}

export default App;