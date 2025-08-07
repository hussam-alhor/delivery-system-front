import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import io from 'socket.io-client';

import 'leaflet/dist/leaflet.css';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({ iconUrl: icon, shadowUrl: iconShadow, iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34] });
L.Marker.prototype.options.icon = DefaultIcon;

const MapUpdater = ({ position }) => {
    const map = useMap();
    useEffect(() => {
        if (position) map.setView(position, 15);
    }, [position, map]);
    return null;
};

export default function TrackingPage({ token }) {
    const { orderId } = useParams();
    const [driverPosition, setDriverPosition] = useState(null);
    const [statusMessage, setStatusMessage] = useState('');
    const [notification, setNotification] = useState(null);
    const socketRef = useRef(null);

    useEffect(() => {
        if (!token || !orderId) return;

        socketRef.current = io('http://localhost:3000', { query: { token } });
        const socket = socketRef.current;

        socket.on('connect', () => {
            setStatusMessage('تم الاتصال بالخادم، في انتظار موقع المندوب...');
            socket.emit('joinOrderRoom', orderId);
        });
        
        socket.on('driverLocationUpdated', (data) => {
            if (data.orderId === orderId) {
                setDriverPosition([data.latitude, data.longitude]);
                setStatusMessage(`تم تحديث موقع المندوب: ${new Date().toLocaleTimeString()}`);
            }
        });

        socket.on('orderAccepted', (data) => setNotification({ type: 'success', message: data.message }));
        socket.on('driverApproaching', (data) => setNotification({ type: 'info', message: data.message }));
        socket.on('connect_error', (err) => setStatusMessage(`فشل الاتصال بالخادم: ${err.message}.`));

        return () => {
            if (socket) socket.disconnect();
        };
    }, [token, orderId]);

    return (
        <div className="h-full w-full relative">
            {notification && (
                <div className={`p-4 z-20 text-white text-center absolute top-0 left-0 right-0 ${notification.type === 'success' ? 'bg-green-500' : 'bg-blue-500'}`}>
                    <span>{notification.message}</span>
                    <button onClick={() => setNotification(null)} className="mr-4 font-bold">إخفاء</button>
                </div>
            )}
            <div className="absolute top-0 left-0 right-0 bottom-0 z-10">
                <MapContainer 
                    key={orderId} 
                    center={driverPosition || [24.7136, 46.6753]} 
                    zoom={13} 
                    style={{ height: '100%', width: '100%' }}
                >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' />
                    {driverPosition && (
                        <Marker position={driverPosition}>
                            <Popup>المندوب هنا!</Popup>
                        </Marker>
                    )}
                    <MapUpdater position={driverPosition} />
                </MapContainer>
            </div>
             <div className="absolute bottom-5 right-5 z-20 bg-white p-3 rounded-lg shadow-lg">
                <p className="text-sm text-slate-500">{statusMessage}</p>
            </div>
        </div>
    );
}
