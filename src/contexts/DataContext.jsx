import React, { createContext, useState } from 'react';

export const DataContext = createContext(null);

export const DataProvider = ({ children }) => {
    const [events, setEvents] = useState([]);
    const [users, setUsers] = useState([]);
    const [feedbacks, setFeedbacks] = useState([]);
    const [allBookings, setAllBookings] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const value = { events, users, feedbacks, allBookings, searchTerm, setSearchTerm, isLoading, setIsLoading, setEvents, setUsers, setFeedbacks, setAllBookings };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

