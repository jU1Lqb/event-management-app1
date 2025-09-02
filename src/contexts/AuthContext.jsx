import React, { createContext, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isAuthReady, setIsAuthReady] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [bookings, setBookings] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [notifications, setNotifications] = useState([]);
    const notificationSound = useRef(null);
    const navigate = useNavigate();

    // Initialize
    useEffect(() => {
        notificationSound.current = new Audio('/notify.mp3'); 
        try {
            const savedUser = localStorage.getItem('eventMagsUser');
            if (savedUser) { setUser(JSON.parse(savedUser)); }
        } catch (error) {
            localStorage.removeItem('eventMagsUser');
        } finally {
            setIsAuthReady(true);
        }
    }, []);

    // Fetch user-specific data
    const fetchUserData = useCallback(async (currentUser, addToast) => {
        if (!currentUser) {
            setBookings([]);
            setWishlist([]);
            setNotifications([]);
            return;
        }
        try {
            const dataPromises = [
                fetch(`http://localhost/event-checkin/api.php?action=get_notifications&user_id=${currentUser.id}`),
            ];
            if (currentUser.role === 'guest') {
                dataPromises.push(fetch(`http://localhost/event-checkin/api.php?action=get_user_bookings&user_id=${currentUser.id}`));
                dataPromises.push(fetch(`http://localhost/event-checkin/api.php?action=get_user_wishlist&user_id=${currentUser.id}`));
            }
            const responses = await Promise.all(dataPromises);
            const jsonData = await Promise.all(responses.map(res => res.json()));
            const [notificationsData, bookingsData, wishlistData] = jsonData;
            
            setNotifications(prev => {
                if (notificationsData && !notificationsData.error) {
                    if (prev.length > 0 && notificationsData.filter(n => !n.is_read).length > prev.filter(n => !n.is_read).length) {
                        notificationSound.current?.play().catch(() => {});
                    }
                    return notificationsData;
                }
                return prev;
            });
            if (bookingsData && !bookingsData.error) setBookings(bookingsData);
            if (wishlistData && !wishlistData.error) {
                setWishlist(wishlistData.map(item => item.event_id).filter(Boolean));
            }
        } catch (error) {
            if (addToast) addToast('Error', 'Could not fetch your user data.', 'error');
        }
    }, []);
    
    // Auth-related functions will now get addToast from the component calling them
    const value = { user, isAuthReady, isLoading, bookings, wishlist, notifications, setUser, setIsLoading, setNotifications, setBookings, setWishlist, navigate, fetchUserData };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

