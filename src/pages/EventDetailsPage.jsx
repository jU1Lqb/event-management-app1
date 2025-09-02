import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeft, Heart, Share2, Twitter, Facebook } from 'lucide-react';

const EventDetailsPage = () => {
    const navigate = useNavigate();
    const { eventId } = useParams();
    const { events, handleRegister } = useData();
    const { user, wishlist, handleWishlistToggle } = useAuth();
    const { addToast } = useToast();

    const event = events.find(e => e.id.toString() === eventId);

    if (events.length === 0) return <LoadingSpinner />;

    if (!event) {
        return (
            <div className="text-center p-12">
                <Card>
                    <CardContent className="pt-6">
                        <h2 className="text-2xl font-bold text-red-600">Event Not Found</h2>
                        <Link to="/events" className="mt-6 inline-block px-6 py-2 bg-indigo-600 text-white rounded-full font-semibold">Return to Events</Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const isInWishlist = wishlist.includes(parseInt(eventId));

    return (
        <div>
            <button onClick={() => navigate('/events')} className="flex items-center gap-2 text-indigo-600 hover:underline mb-4"><ArrowLeft size={16} /> Back to Events</button>
            <Card>
                <div className="relative">
                    <img src={event.image_url ? `http://localhost/event-checkin/uploads/${event.image_url}` : 'https://placehold.co/800x400/6366f1/ffffff?text=EventMags'} alt={event.name} className="w-full h-64 object-cover rounded-t-xl" />
                    {user?.role === 'guest' && (
                        <button onClick={() => handleWishlistToggle(parseInt(eventId))} className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-md z-10">
                            <Heart size={20} className={isInWishlist ? 'text-red-500 fill-current' : 'text-gray-500'} />
                        </button>
                    )}
                </div>
                <CardHeader>
                    <CardTitle className="text-3xl">{event.name}</CardTitle>
                    <CardDescription>{event.category}</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-lg mb-4">{event.description || "No description provided."}</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
                        <p><strong>Date:</strong> {new Date(event.date).toLocaleString()}</p>
                        <p><strong>Venue:</strong> {event.venue}</p>
                        <p><strong>Price:</strong> {parseFloat(event.price) > 0 ? `$${parseFloat(event.price).toFixed(2)}` : 'Free'}</p>
                    </div>
                    {user?.role === 'guest' && (
                        <button onClick={() => handleRegister(event)} className={`mt-6 w-full text-white py-3 px-4 rounded-full font-semibold ${parseFloat(event.price) > 0 ? 'bg-indigo-600' : 'bg-green-600'}`}>
                            {parseFloat(event.price) > 0 ? 'Pay & Register' : 'Register for Free'}
                        </button>
                    )}
                    {/* Add share functionality back if needed */}
                </CardContent>
            </Card>
        </div>
    );
};

export default EventDetailsPage;

