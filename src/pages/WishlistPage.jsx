import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';

// 1. Import context hooks
import { useData } from '../contexts/DataContext';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

// 2. Remove props
const WishlistPage = () => {
  // 3. Get data and functions from contexts
  const { events, wishlist, fetchAllData } = useData();
  const { currentUserId, userRole } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const wishlistEvents = events.filter(e => wishlist.includes(e.id));

  const handleWishlistToggle = (eventId) => {
    const isInWishlist = wishlist.includes(eventId);
    const action = isInWishlist ? 'remove_from_wishlist' : 'add_to_wishlist';
    
    const formData = new FormData();
    formData.append('action', action);
    formData.append('user_id', currentUserId);
    formData.append('event_id', eventId);
    
    fetch('http://localhost/event-checkin/api.php', {
        method: 'POST',
        body: formData,
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            addToast('Success', data.message, 'success');
            fetchAllData(); // Refresh data from context
        } else {
            addToast('Error', data.message, 'error');
        }
    })
    .catch(err => {
        addToast('Connection Error', 'Could not update wishlist.', 'error');
    });
  };

  const viewEventDetails = (eventId) => {
    // This should ideally be handled by a shared state or passed via router state
    // For now, we can navigate and assume the detail page will fetch its own data
    navigate(`/event-details/${eventId}`);
  };

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Wishlist</h1>
      {wishlistEvents.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {wishlistEvents.map(event => (
            <div key={event.id} className="bg-white rounded-xl shadow-lg flex flex-col hover:shadow-xl transition-shadow overflow-hidden relative">
              <button 
                onClick={() => handleWishlistToggle(event.id)}
                className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-md hover:bg-red-100 transition-colors z-10"
                title="Remove from Wishlist"
              >
                <Heart size={20} className="text-red-500 fill-current" />
              </button>
              <img 
                src={event.image_url ? `http://localhost/event-checkin/uploads/${event.image_url}` : 'https://placehold.co/600x400/6366f1/ffffff?text=EventMags'} 
                alt={event.name} 
                className="w-full h-48 object-cover cursor-pointer"
                onClick={() => viewEventDetails(event.id)}
              />
              <div className="p-6 flex flex-col flex-grow cursor-pointer" onClick={() => viewEventDetails(event.id)}>
                <h3 className="text-xl font-bold text-gray-900">{event.name}</h3>
                <p className="text-sm text-gray-500">{event.category}</p>
                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{event.date ? new Date(event.date).toLocaleDateString() : 'No Date'}</span>
                  <span className="text-lg font-bold">{parseFloat(event.price) > 0 ? `$${parseFloat(event.price).toFixed(2)}` : 'Free'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg">
          <p className="text-xl font-semibold text-gray-700">Your wishlist is empty.</p>
          <p className="text-gray-500 mt-2">Add events you're interested in to see them here.</p>
          <Link to="/events" className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors">
            Explore Events
          </Link>
        </div>
      )}
    </div>
  );
};

export default WishlistPage;
