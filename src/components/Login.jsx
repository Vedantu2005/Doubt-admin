import React, { useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../firebase'; // Adjust path based on your project

const Login = ({ onLoginSuccess }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errorMessage, setErrorMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setLoading(true);

        try {
            const q = query(
                collection(db, 'admin_user'),
                where('email', '==', email),
                where('status', '==', true)
            );

            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                setErrorMessage('User not found or inactive.');
            } else {
                const userData = querySnapshot.docs[0].data();

                if (userData.password === password) {
                    console.log('Login successful');

                    localStorage.setItem('userName', userData.name || userData.email);
                    localStorage.setItem('isAuthenticated', 'true');

                    if (onLoginSuccess) onLoginSuccess(userData);
                } else {
                    setErrorMessage('Incorrect password.');
                }
            }
        } catch (error) {
            console.error('Login error:', error);
            setErrorMessage('Something went wrong. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-gray-100 flex items-center justify-center h-screen font-['Inter',_sans-serif]">
            <div className="bg-white w-full max-w-md p-8 rounded-xl shadow-lg">
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Admin Panel</h1>
                    <p className="text-gray-500 mt-2">Please sign in to continue</p>
                </div>

                <form onSubmit={handleLogin}>
                    {/* Email */}
                    <div className="mb-6">
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    {/* Password */}
                    <div className="mb-6">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    {/* Error Message */}
                    <div className="text-red-500 text-sm text-center mb-4 h-5">
                        {errorMessage}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full bg-orange-600 text-white font-bold py-3 px-4 rounded-lg transition duration-200 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-orange-700 cursor-pointer'
                            }`}
                    >
                        {loading ? 'Logging in...' : 'Log In'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
