import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function LoginPage({ onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [authError, setAuthError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setAuthError('');
        try {
            const response = await fetch('http://localhost:3000/api/auth/login', { 
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'فشل تسجيل الدخول.');
            
            onLogin(data.token);
            navigate('/');
        } catch (error) {
            setAuthError(error.message);
        }
    };

    return (
        <div className="bg-gray-900 text-slate-300 flex items-center justify-center h-screen" dir="rtl">
            <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-2xl shadow-2xl shadow-indigo-500/10">
                <h1 className="text-3xl font-bold text-center text-white">بوابة المندوب</h1>
                <form onSubmit={handleLogin} className="space-y-4">
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" required className="w-full px-4 py-3 text-white bg-gray-700 border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"/>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور" required className="w-full px-4 py-3 text-white bg-gray-700 border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition"/>
                    {authError && <p className="text-red-400 text-sm text-center pt-1">{authError}</p>}
                    <button type="submit" className="w-full px-4 py-3 font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 transition-transform transform hover:scale-105">دخول</button>
                </form>
            </div>
        </div>
    );
}
