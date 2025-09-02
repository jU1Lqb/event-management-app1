import React, { createContext, useState, useCallback } from 'react';
import Toast from '../components/Toast';

export const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback((title, description, type = 'info') => {
        const id = crypto.randomUUID();
        setToasts(prev => [...prev, { id, title, description, type }]);
    }, []);

    const dismissToast = (id) => {
        setToasts(prev => prev.filter(toast => toast.id !== id));
    };

    return (
        <ToastContext.Provider value={{ addToast }}>
            {children}
            <div className="fixed top-5 right-5 z-[100] w-full max-w-sm">
                {toasts.map(toast => (
                    <Toast 
                        key={toast.id} 
                        message={{ title: toast.title, description: toast.description }} 
                        type={toast.type} 
                        onDismiss={() => dismissToast(toast.id)} 
                    />
                ))}
            </div>
        </ToastContext.Provider>
    );
};

