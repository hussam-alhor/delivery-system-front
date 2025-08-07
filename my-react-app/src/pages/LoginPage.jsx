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
            if (!response.ok) throw new Error(data.message || 'فشل تسجيل الدخول');
            onLogin(data.token);
            navigate('/');
        } catch (error) {
            setAuthError(error.message);
        }
    };

    return (
        <div className="bg-slate-100 flex items-center justify-center h-screen">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-lg">
                <h1 className="text-3xl font-bold text-center text-slate-800">أهلاً بك</h1>
                <p className="text-center text-slate-500">سجل الدخول لمتابعة طلباتك</p>
                <form onSubmit={handleLogin} className="space-y-4">
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="البريد الإلكتروني" required className="w-full px-4 py-3 text-slate-700 bg-slate-100 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"/>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="كلمة المرور" required className="w-full px-4 py-3 text-slate-700 bg-slate-100 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"/>
                    {authError && <p className="text-red-500 text-sm text-center pt-1">{authError}</p>}
                    <button type="submit" className="w-full px-4 py-3 font-bold text-white bg-cyan-600 rounded-lg hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-opacity-50 transition-transform transform hover:scale-105">دخول</button>
                </form>
            </div>
        </div>
    );
}
