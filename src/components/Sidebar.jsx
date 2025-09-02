import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { ToastContext } from '../contexts/ToastContext';
import { LayoutDashboard, Calendar, Star, Bookmark, Heart, ClipboardList, BarChart2, MessageSquare, LogOut, Users } from 'lucide-react';

const Sidebar = () => {
    const { user, navigate, setUser } = useContext(AuthContext);
    const { addToast } = useContext(ToastContext);

    const logout = () => {
        localStorage.removeItem('eventMagsUser');
        setUser(null);
        addToast('Logged Out', 'You have been successfully logged out.', 'info');
        navigate('/login');
    };

    const activeLinkStyle = { backgroundColor: '#eef2ff', color: '#4f46e5' };

    return (
        <aside className="w-64 bg-white shadow-md flex flex-col h-screen sticky top-0">
            <div className="p-6 flex items-center gap-2 text-indigo-600">
                <Calendar size={28} />
                <span className="text-2xl font-bold">EventMags</span>
            </div>
            <nav className="flex-1 px-4 py-2 space-y-2">
                <NavLink to="/dashboard" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"><LayoutDashboard size={20} /> Dashboard</NavLink>
                <NavLink to="/events" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"><Calendar size={20} /> Events</NavLink>
                <NavLink to="/reviews" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"><Star size={20} /> Reviews</NavLink>
                
                {user?.role === 'guest' && (
                    <>
                        <NavLink to="/bookings" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"><Bookmark size={20} /> My Bookings</NavLink>
                        <NavLink to="/wishlist" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"><Heart size={20} /> Wishlist</NavLink>
                    </>
                )}
                {(user?.role === 'coordinator' || user?.role === 'admin') && (
                    <>
                        <NavLink to="/checkin" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"><ClipboardList size={20} /> Check-in</NavLink>
                        <NavLink to="/reports" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"><BarChart2 size={20} /> Reports</NavLink>
                    </>
                )}
                <NavLink to="/feedback" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"><MessageSquare size={20} /> Feedback</NavLink>
                {user?.role === 'admin' && (
                    <NavLink to="/user-management" style={({ isActive }) => isActive ? activeLinkStyle : undefined} className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"><Users size={20} /> User Management</NavLink>
                )}
            </nav>
            <div className="p-4 border-t">
                <button className="w-full flex items-center gap-3 px-4 py-2 rounded-lg text-gray-600 hover:bg-red-50 hover:text-red-600" onClick={logout}><LogOut size={20} /> Logout</button>
            </div>
        </aside>
    );
};
export default Sidebar;

