import React, { useState } from 'react';
import { createBrowserRouter, RouterProvider, Navigate, Outlet } from 'react-router-dom';

import Layout from './components/Layout';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TrackingPage from './pages/TrackingPage';
import CreateOrderPage from './pages/CreateOrderPage';

export default function App() {
    const [token, setToken] = useState(() => localStorage.getItem('authToken'));

    const handleLogin = (newToken) => {
        localStorage.setItem('authToken', newToken);
        setToken(newToken);
    };

    const handleLogout = () => {
        localStorage.removeItem('authToken');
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
                    <Layout onLogout={handleLogout} />
                </ProtectedRoute>
            ),
            children: [
                {
                    
                    index: true, 
                    element: <DashboardPage />,
                },
                {
                    path: 'track/:orderId',
                    element: <TrackingPage token={token} />,
                },
                {
                    path: 'create-order',
                    element: <CreateOrderPage token={token} />,
                },
            ],
        },
    ]);

    return <RouterProvider router={router} />;
}
