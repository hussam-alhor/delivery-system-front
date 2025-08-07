import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';

export default function DashboardPage({ token, onLogout }) {
    const [openOrders, setOpenOrders] = useState([]);
    const [activeOrder, setActiveOrder] = useState(null);
    const [apiError, setApiError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [locationStatus, setLocationStatus] = useState('في الانتظار...');
    const [notification, setNotification] = useState(null);

    const socketRef = useRef(null);
    const locationWatcherId = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (!token) return;

        if (!activeOrder) {
            fetchOpenOrders();
        }

        const notificationSocket = io('http://localhost:3000', { query: { token } });
        notificationSocket.on('connect', () => console.log('[Driver App] Connected for notifications.'));
        notificationSocket.on('newOrderAvailable', (newOrder) => {
            setNotification(`طلب جديد متاح في: ${newOrder.deliveryAddress}`);
            setOpenOrders(prevOrders => [newOrder, ...prevOrders.filter(o => o._id !== newOrder._id)]);
        });

        return () => notificationSocket.disconnect();
    }, [token, activeOrder]);

    useEffect(() => {
        if (activeOrder && token) {
            startLocationTracking(activeOrder._id || activeOrder.id);
        }
        return () => stopLocationTracking();
    }, [activeOrder, token]);

    const fetchOpenOrders = async () => {
        setIsLoading(true);
        setApiError('');
        try {
            const response = await fetch('http://localhost:3000/api/orders/available', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) throw new Error('فشل في جلب الطلبات');
            const data = await response.json();
            setOpenOrders(data);
        } catch (error) {
            setApiError(error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAcceptOrder = async (orderId) => {
        setApiError('');
        try {
            const response = await fetch(`http://localhost:3000/api/orders/accept/${orderId}`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'لا يمكن قبول الطلب');
            setActiveOrder(data.order);
        } catch (error) {
            setApiError(error.message);
        }
    };

    const startLocationTracking = (orderId) => {
        if (locationWatcherId.current) return;
        socketRef.current = io('http://localhost:3000', { query: { token } });
        const socket = socketRef.current;
        socket.on('connect', () => {
            setLocationStatus('متصل بالخادم، جارٍ البحث عن إشارة GPS...');
            if (navigator.geolocation) {
                locationWatcherId.current = navigator.geolocation.watchPosition(
                    (position) => {
                        const { latitude, longitude } = position.coords;
                        socket.emit('updateDriverLocation', { orderId, latitude, longitude });
                        setLocationStatus(`تم إرسال الموقع بنجاح في ${new Date().toLocaleTimeString()}`);
                    },
                    (error) => setLocationStatus(`خطأ في تحديد الموقع: ${error.message}`),
                    { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
                );
            }
        });
    };

    const stopLocationTracking = () => {
        if (locationWatcherId.current) navigator.geolocation.clearWatch(locationWatcherId.current);
        if (socketRef.current) socketRef.current.disconnect();
        locationWatcherId.current = null;
        socketRef.current = null;
    };

    const handleCompleteDelivery = () => {
        stopLocationTracking();
        setActiveOrder(null);
    };

    const handleLogoutClick = () => {
        onLogout();
        navigate('/login');
    };

    if (activeOrder) {
        return (
            <div className="bg-gray-900 text-slate-300 flex items-center justify-center h-screen" dir="rtl">
                <div className="w-full max-w-md p-8 bg-gray-800 rounded-2xl shadow-2xl shadow-green-500/10 text-center">
                    <h1 className="text-3xl font-bold text-green-400 mb-4">التوصيل قيد التنفيذ</h1>
                    <div className="animate-pulse text-green-300 mb-6">
                        <svg className="inline-block w-8 h-8 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                        <p>يتم الآن تتبع موقعك...</p>
                    </div>
                    <div className="text-right bg-gray-700/50 p-4 rounded-lg mb-6 space-y-2">
                        <p><span className="font-semibold text-slate-400">رقم الطلب:</span> <span className="font-mono text-white">{activeOrder._id || activeOrder.id}</span></p>
                        <p><span className="font-semibold text-slate-400">عنوان التوصيل:</span> <span className="text-white">{activeOrder.deliveryAddress}</span></p>
                        <p className="pt-2"><span className="font-semibold text-slate-400">حالة التتبع:</span> <span className="text-yellow-400">{locationStatus}</span></p>
                    </div>
                    <button onClick={handleCompleteDelivery} className="w-full px-4 py-3 font-bold text-white bg-green-600 rounded-lg hover:bg-green-700 transition-transform transform hover:scale-105">إنهاء التوصيل</button>
                    <button onClick={handleLogoutClick} className="w-full mt-4 px-4 py-2 text-sm text-gray-400 hover:text-white hover:bg-gray-700 rounded-lg transition">تسجيل الخروج</button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-gray-900 text-slate-300 min-h-screen p-4 sm:p-8" dir="rtl">
            {notification && (
                <div className="fixed top-5 right-5 bg-indigo-500 text-white py-3 px-5 rounded-lg shadow-lg z-50 flex items-center space-x-4" dir="ltr">
                    <p>{notification}</p>
                    <button onClick={() => setNotification(null)} className="text-indigo-100 hover:text-white font-bold">&times;</button>
                </div>
            )}
            <header className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold text-white">الطلبات المتاحة</h1>
                <button onClick={handleLogoutClick} className="px-4 py-2 text-sm font-semibold text-white bg-red-600 rounded-lg hover:bg-red-700 transition">تسجيل الخروج</button>
            </header>
            {isLoading && <p className="text-center text-slate-400">جاري تحميل الطلبات...</p>}
            {apiError && <p className="text-center text-red-400">{apiError}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {openOrders.length > 0 ? openOrders.map(order => (
                    <div key={order._id} className="bg-gray-800 p-6 rounded-xl shadow-lg border border-gray-700 flex flex-col justify-between hover:border-indigo-500 hover:shadow-indigo-500/20 transition-all duration-300">
                        <div>
                           <h2 className="text-xl font-semibold text-white mb-2">طلب توصيل جديد</h2>
                           <p className="text-slate-400 mb-1"><span className="font-semibold">من العميل:</span> {order.client.name || 'غير محدد'}</p>
                           <p className="text-slate-400 mb-4"><span className="font-semibold">إلى:</span> {order.deliveryAddress}</p>
                        </div>
                        <button onClick={() => handleAcceptOrder(order._id)} className="w-full mt-4 px-4 py-3 font-bold text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50 transition-transform transform hover:scale-105">قبول الطلب</button>
                    </div>
                )) : !isLoading && <p className="col-span-full text-center text-slate-500 mt-8">لا توجد طلبات متاحة حالياً.</p>}
            </div>
        </div>
    );
}
