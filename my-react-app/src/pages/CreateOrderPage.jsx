import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function CreateOrderPage({ token }) {
    const [pickupAddress, setPickupAddress] = useState('');
    const [deliveryAddress, setDeliveryAddress] = useState('');
    const [description, setDescription] = useState('');
    const [expectedDeliveryTime, setExpectedDeliveryTime] = useState('');
    const [latitude, setLatitude] = useState(null);
    const [longitude, setLongitude] = useState(null);
    const [locationMessage, setLocationMessage] = useState('');
    const [apiResponse, setApiResponse] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const navigate = useNavigate();

    const handleGetLocation = () => {
        setLocationMessage('جارٍ تحديد موقعك...');
        setApiResponse(null);
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const lat = position.coords.latitude;
                    const lon = position.coords.longitude;
                    setLatitude(lat);
                    setLongitude(lon);
                    setLocationMessage('تم تحديد الموقع بنجاح!');
                },
                (error) => {
                    console.error("Error getting location:", error);
                    setLocationMessage('فشل تحديد الموقع. يرجى السماح بالوصول لموقعك.');
                }
            );
        } else {
            setLocationMessage("متصفحك لا يدعم تحديد الموقع.");
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setApiResponse(null);
        
        if (!latitude || !longitude) {
            setApiResponse({ error: true, message: 'يرجى تحديد موقع التسليم أولاً باستخدام الزر.' });
            return;
        }
        
        setIsLoading(true);

        const orderData = {
            pickupAddress,
            deliveryAddress,
            description,
            expectedDeliveryTime: new Date(expectedDeliveryTime).toISOString(),
            latitude,
            longitude,
        };

        try {
            const response = await fetch('http://localhost:3000/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderData)
            });
            const data = await response.json();
            if (!response.ok) {
                let errorMessage = data.message || 'فشل إنشاء الطلب';
                if (data.errors && Array.isArray(data.errors)) {
                    errorMessage = data.errors.map(err => Object.values(err)[0]).join(', ');
                }
                throw new Error(errorMessage);
            }
            setApiResponse({ error: false, message: `تم إنشاء الطلب بنجاح! رقم الطلب: ${data._id || data.id}` });
            setPickupAddress('');
            setDeliveryAddress('');
            setDescription('');
            setExpectedDeliveryTime('');
            setLatitude(null);
            setLongitude(null);
            setLocationMessage('');
        } catch (error) {
            setApiResponse({ error: true, message: error.message });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-slate-100 flex items-center justify-center h-full">
            <div className="w-full max-w-2xl p-8 space-y-6 bg-white rounded-2xl shadow-lg -mt-16">
                <h1 className="text-3xl font-bold text-center text-slate-800">إنشاء طلب توصيل جديد</h1>
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" value={pickupAddress} onChange={e => setPickupAddress(e.target.value)} placeholder="عنوان الاستلام" required className="w-full px-4 py-3 bg-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"/>
                    <input type="text" value={deliveryAddress} onChange={e => setDeliveryAddress(e.target.value)} placeholder="عنوان التسليم" required className="w-full px-4 py-3 bg-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"/>
                    <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="وصف الطلب (اختياري)" className="w-full px-4 py-3 bg-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"/>
                    <input type="datetime-local" value={expectedDeliveryTime} onChange={e => setExpectedDeliveryTime(e.target.value)} required className="w-full px-4 py-3 bg-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"/>
                    
                    <div className="flex items-center space-x-4 space-x-reverse pt-2">
                        <button type="button" onClick={handleGetLocation} className="px-5 py-2 font-semibold text-cyan-700 bg-cyan-100 rounded-lg hover:bg-cyan-200 transition">
                            📍 تحديد موقع التسليم
                        </button>
                        <p className={`text-sm ${latitude ? 'text-green-600' : 'text-slate-500'}`}>{locationMessage}</p>
                    </div>
                    
                    {apiResponse && <p className={`${apiResponse.error ? 'text-red-500' : 'text-green-500'} text-center font-semibold pt-2`}>{apiResponse.message}</p>}
                    
                    <button type="submit" disabled={isLoading} className="w-full px-4 py-3 font-bold text-white bg-cyan-600 rounded-lg hover:bg-cyan-700 transition-transform transform hover:scale-105 disabled:bg-cyan-400 disabled:scale-100">
                        {isLoading ? 'جارٍ الإنشاء...' : 'إنشاء الطلب'}
                    </button>
                </form>
            </div>
        </div>
    );
}
