import React, { useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { DataContext } from '../contexts/DataContext';
import { Search, Bell, UserCircle } from 'lucide-react';

const Header = () => {
    const { user, notifications, setNotifications, navigate } = useContext(AuthContext);
    const { searchTerm, setSearchTerm } = useContext(DataContext);
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfileMenu, setShowProfileMenu] = useState(false);
    const unreadCount = Array.isArray(notifications) ? notifications.filter(n => n.is_read == 0).length : 0;

    const handleMarkAsRead = (notificationId) => {
        setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, is_read: 1 } : n));
        const formData = new FormData();
        formData.append('action', 'mark_notification_read');
        formData.append('notification_id', notificationId);
        formData.append('user_id', user.id);
        fetch('http://localhost/event-checkin/api.php', { method: 'POST', body: formData });
    };

    const handleNotificationClick = (notification) => {
        handleMarkAsRead(notification.id);
        if (notification.link) {
            navigate(`/${notification.link}`);
        }
        setShowNotifications(false);
    };

    return (
        <header className="flex items-center justify-between h-16 bg-white px-8 border-b">
            <div className="relative flex items-center">
                <input 
                    type="text" 
                    placeholder="Search events..." 
                    className="w-full md:w-96 pl-10 pr-4 py-2 rounded-full bg-gray-100 border-transparent focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search size={18} className="absolute left-3 text-gray-400" />
            </div>
            <div className="flex items-center space-x-6">
                <div className="relative">
                    <button className="relative text-gray-600 hover:text-indigo-600" onClick={() => setShowNotifications(!showNotifications)}>
                        <Bell size={24} />
                        {unreadCount > 0 && (
                            <span className="absolute -top-2 -right-2 h-5 w-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center border-2 border-white">{unreadCount}</span>
                        )}
                    </button>
                    {showNotifications && (
                        <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border z-50">
                            <div className="p-4 border-b"><h3 className="font-bold">Notifications</h3></div>
                            {Array.isArray(notifications) && notifications.length > 0 ? (
                                notifications.map((notif) => (
                                    <div key={notif.id} className={`p-4 text-sm border-b last:border-b-0 cursor-pointer ${notif.is_read == 0 ? 'bg-indigo-50 hover:bg-indigo-100' : 'hover:bg-gray-50'}`} onClick={() => handleNotificationClick(notif)}>
                                        <p className={`text-gray-700 ${notif.is_read == 0 ? 'font-bold' : ''}`}>{notif.message}</p>
                                        <p className="text-xs text-gray-400 mt-1">{new Date(notif.timestamp).toLocaleString()}</p>
                                    </div>
                                ))
                            ) : (
                                <div className="p-4 text-sm text-gray-500">No notifications.</div>
                            )}
                        </div>
                    )}
                </div>
                <div className="relative">
                    <button onClick={() => setShowProfileMenu(!showProfileMenu)} className="flex items-center gap-2 text-gray-700 hover:text-indigo-600">
                        <UserCircle size={28} />
                        <div>
                            <p className="font-semibold text-sm">{user?.name || 'User'}</p>
                            <p className="text-xs text-gray-500 capitalize">{user?.role}</p>
                        </div>
                    </button>
                    {showProfileMenu && (
                         <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border z-50">
                             <Link to="/profile" onClick={() => setShowProfileMenu(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">My Profile</Link>
                         </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;

