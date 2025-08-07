import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';

export default function Layout({ onLogout }) {
    const navigate = useNavigate();

    const handleLogoutClick = () => {
        onLogout();
        navigate('/login');
    };

    return (
        <div className="h-screen w-screen flex flex-col" dir="rtl">
            <header className="p-4 bg-white shadow-md flex-shrink-0 z-20">
                <div className="flex justify-between items-center">
                    <nav className="flex items-center space-x-6 space-x-reverse">
                        <Link to="/" className="text-lg font-bold text-slate-800 hover:text-cyan-600 transition ml-3.5">لوحة التحكم</Link>
                        <Link to="/create-order" className="text-lg font-bold text-slate-800 hover:text-cyan-600 transition">إنشاء طلب</Link>
                    </nav>
                    <button onClick={handleLogoutClick} className="px-4 py-2 font-semibold text-sm text-slate-600 bg-slate-200 rounded-lg hover:bg-slate-300 transition">
                        تسجيل الخروج
                    </button>
                </div>
            </header>
            <main className="flex-grow relative">
                <Outlet />
            </main>
        </div>
    );
}
