import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusCircle, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';
import EventForm from '../components/EventForm';
import EventList from '../components/EventList';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';

const EventsPage = () => {
    const navigate = useNavigate();
    const { userRole, currentUserId } = useAuth();
    // Safely destructure searchTerm with a default value to prevent crashes
    const { events, searchTerm = '', wishlist, handleWishlistToggle } = useData();
    const { addToast } = useToast();

    // State for create/edit event modal
    const [isCreatingEvent, setIsCreatingEvent] = useState(false);
    const [editingEvent, setEditingEvent] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [eventToDelete, setEventToDelete] = useState(null);

    // State for advanced filters
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterDate, setFilterDate] = useState('');
    const [filterPrice, setFilterPrice] = useState('all');

    const safeEvents = Array.isArray(events) ? events : [];

    // Memoized list of unique categories for the dropdown
    const uniqueCategories = useMemo(() => {
        const categories = new Set(safeEvents.map(event => event.category).filter(Boolean));
        return ['all', ...Array.from(categories)];
    }, [safeEvents]);

    // --- THIS IS THE FIXED PART ---
    // The entire filtering logic is now wrapped with safety checks for null or undefined values.
    const filteredEvents = useMemo(() => {
        return safeEvents.filter(event => {
            if (!event) return false; // Skip if the event object itself is invalid

            // Search term filter
            const lowercasedSearch = searchTerm.toLowerCase();
            const matchesSearch =
                (event.name?.toLowerCase().includes(lowercasedSearch)) ||
                (event.category?.toLowerCase().includes(lowercasedSearch)) ||
                (event.venue?.toLowerCase().includes(lowercasedSearch));

            // Category filter
            const matchesCategory = filterCategory === 'all' || event.category === filterCategory;

            // Date filter
            const matchesDate = !filterDate || (event.date && event.date.startsWith(filterDate));

            // Price filter (checks if price exists)
            const price = parseFloat(event.price);
            const matchesPrice =
                filterPrice === 'all' ||
                (filterPrice === 'free' && price === 0) ||
                (filterPrice === 'paid' && price > 0);
            
            return matchesSearch && matchesCategory && matchesDate && matchesPrice;
        });
    }, [safeEvents, searchTerm, filterCategory, filterDate, filterPrice]);
    
    const clearFilters = () => {
        setFilterCategory('all');
        setFilterDate('');
        setFilterPrice('all');
    };

    // --- These functions are placeholders, logic is in contexts ---
    const handleCreateOrUpdateEvent = (eventData) => {
        addToast('Notice', 'Event creation is handled in the DataContext.', 'info');
    };

    const confirmDeleteEvent = () => {
         addToast('Notice', 'Event deletion is handled in the DataContext.', 'info');
    };

    const viewEventDetails = (eventId) => {
        navigate(`/event-details/${eventId}`);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Events</h1>
                {(userRole === 'coordinator' || userRole === 'admin') && (
                    <button onClick={() => { setIsCreatingEvent(!isCreatingEvent); setEditingEvent(null); }} className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors">
                        <PlusCircle size={20} />
                        {isCreatingEvent ? 'View Events' : 'Create Event'}
                    </button>
                )}
            </div>

            {/* Advanced Filter Bar */}
            {!isCreatingEvent && (
                 <Card className="mb-6 bg-gray-50">
                    <CardContent className="pt-6">
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                            {/* Category Filter */}
                            <div>
                                <label htmlFor="category-filter" className="block text-sm font-medium text-gray-700">Category</label>
                                <select id="category-filter" value={filterCategory} onChange={(e) => setFilterCategory(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2">
                                    {uniqueCategories.map(cat => <option key={cat} value={cat}>{cat === 'all' ? 'All Categories' : cat}</option>)}
                                </select>
                            </div>
                            {/* Date Filter */}
                            <div>
                                <label htmlFor="date-filter" className="block text-sm font-medium text-gray-700">Date</label>
                                <input type="date" id="date-filter" value={filterDate} onChange={(e) => setFilterDate(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" />
                            </div>
                            {/* Price Filter */}
                            <div>
                                <label htmlFor="price-filter" className="block text-sm font-medium text-gray-700">Price</label>
                                <select id="price-filter" value={filterPrice} onChange={(e) => setFilterPrice(e.target.value)} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2">
                                    <option value="all">All Prices</option>
                                    <option value="free">Free</option>
                                    <option value="paid">Paid</option>
                                </select>
                            </div>
                            {/* Clear Button */}
                            <button onClick={clearFilters} className="flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-md font-semibold hover:bg-gray-700 transition-colors">
                                <X size={16} /> Clear Filters
                            </button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {isCreatingEvent && (userRole === 'coordinator' || userRole === 'admin') ?
                <EventForm
                    editingEvent={editingEvent}
                    handleCreateOrUpdateEvent={handleCreateOrUpdateEvent}
                    setIsCreatingEvent={setIsCreatingEvent}
                    setEditingEvent={setEditingEvent}
                /> :
                (filteredEvents.length > 0 ? 
                    <EventList
                        mockEvents={filteredEvents}
                        userRole={userRole}
                        currentUserId={currentUserId}
                        viewEventDetails={viewEventDetails}
                        setEditingEvent={setEditingEvent}
                        setIsCreatingEvent={setIsCreatingEvent}
                        setEventToDelete={setEventToDelete}
                        setShowDeleteModal={setShowDeleteModal}
                        wishlist={wishlist}
                        handleWishlistToggle={handleWishlistToggle}
                    /> :
                    <Card><CardContent><p className="text-center text-gray-600 py-8">No events match the current filters.</p></CardContent></Card>
                )
            }

            {showDeleteModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <Card className="max-w-md w-full">
                        <CardHeader>
                            <CardTitle>Delete Event</CardTitle>
                            <CardDescription>Are you sure you want to delete the event "{eventToDelete?.name}"? This action cannot be undone.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="flex justify-end gap-3 mt-4">
                                <button onClick={() => setShowDeleteModal(false)} className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100 transition-colors">
                                    Cancel
                                </button>
                                <button onClick={confirmDeleteEvent} className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors">
                                    Delete Event
                                </button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};

export default EventsPage;

