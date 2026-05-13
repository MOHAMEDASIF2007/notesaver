import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { removeToken, isAuthenticated } from '../utils/auth';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const Navbar = () => {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();
    const isAuth = isAuthenticated();

    const handleLogout = () => {
        removeToken();
        navigate('/login');
    };

    return (
        <nav className="sticky top-0 z-50 vibrant-glass border-b border-gray-100 dark:border-gray-800 px-4 dark:bg-gray-900/80">
            <div className="max-w-7xl mx-auto flex justify-between h-20 items-center">
                <Link to="/" className="flex items-center gap-2 group">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg group-hover:rotate-12 transition-transform">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </div>
                    <span className="text-2xl font-bold font-heading text-gradient">
                        Notes saver
                    </span>
                </Link>

                <div className="flex items-center gap-4">
                    {isAuth ? (
                        <>
                            <Link
                                to="/dashboard"
                                className="text-gray-600 hover:text-gray-900 px-4 py-2 rounded-xl text-sm font-semibold transition-colors"
                            >
                                Dashboard
                            </Link>
                            <button
                                onClick={handleLogout}
                                className="bg-red-50 hover:bg-red-100 text-red-600 px-6 py-2.5 rounded-xl text-sm font-bold border border-red-100 transition-all active:scale-95"
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="text-gray-600 hover:text-gray-900 px-6 py-2.5 rounded-xl text-sm font-semibold transition-colors"
                            >
                                Login
                            </Link>
                            <Link
                                to="/register"
                                className="bg-gradient-to-r from-indigo-600 to-pink-500 hover:from-pink-500 hover:to-indigo-600 text-white px-8 py-3 rounded-2xl text-sm font-bold shadow-lg shadow-indigo-200 dark:shadow-indigo-900/20 transition-all hover:-translate-y-0.5 active:translate-y-0"
                            >
                                Register
                            </Link>
                        </>
                    )}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 ml-2"
                        title="Toggle Theme"
                    >
                        {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
                    </button>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
