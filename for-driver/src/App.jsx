import React, { useState } from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';

export default function App() {
    const [token, setToken] = useState(() => localStorage.getItem('driverAuthToken'));

    const handleLogin = (newToken) => {
        localStorage.setItem('driverAuthToken', newToken);
        setToken(newToken);
    };

    const handleLogout = () => {
        localStorage.removeItem('driverAuthToken');
        setToken(null);
    };

    const ProtectedRoute = ({ children }) => {
        if (!token) {
            return <Navigate to="/login" replace />;
        }
        return children;
    };
    
    const router = createBrowserRouter([
        {
            path: '/login',
            element: token ? <Navigate to="/" /> : <LoginPage onLogin={handleLogin} />,
        },
        {
            path: '/',
            element: (
                <ProtectedRoute>
                    <DashboardPage token={token} onLogout={handleLogout} />
                </ProtectedRoute>
            ),
        },
    ]);

    return <RouterProvider router={router} />;
}
