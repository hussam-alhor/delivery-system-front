import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function DashboardPage() {
    const [orderIdInput, setOrderIdInput] = useState('');
    const navigate = useNavigate();

    const handleStartTracking = (e) => {
        e.preventDefault();
        if (orderIdInput) {
            navigate(`/track/${orderIdInput.trim()}`);
        }
    };

    return (
        <div className="bg-slate-100 flex items-center justify-center h-full">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-2xl shadow-lg -mt-16">
                <h1 className="text-3xl font-bold text-center text-slate-800">تتبع طلب التوصيل</h1>
                <form onSubmit={handleStartTracking} className="space-y-4">
                    <input 
                        name="orderId" 
                        type="text" 
                        required 
                        value={orderIdInput} 
                        onChange={(e) => setOrderIdInput(e.target.value)}
                        className="w-full px-4 py-3 text-slate-700 bg-slate-100 border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500 transition text-center" 
                        placeholder="أدخل رقم الطلب هنا"
                    />
                    <button type="submit" className="w-full px-4 py-3 font-bold text-white bg-cyan-600 rounded-lg hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-opacity-50 transition-transform transform hover:scale-105">تتبع الآن</button>
                </form>
            </div>
        </div>
    );
}
