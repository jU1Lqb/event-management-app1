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
    const navigate = useNavigate();

    useEffect(() => {
        try {
            const savedUser = localStorage.getItem('eventMagsUser');
            if (savedUser) {
                setUser(JSON.parse(savedUser));
            }
        } catch (error) {
            localStorage.removeItem('eventMagsUser');
        } finally {
            setIsAuthReady(true);
        }
    }, []);

    const value = { user, isAuthReady, isLoading, bookings, wishlist, notifications, setUser, setIsLoading, setNotifications, setBookings, setWishlist, navigate };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

