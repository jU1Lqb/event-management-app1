import React from 'react';
import { Edit, Trash2, Heart } from 'lucide-react';

const EventList = ({ mockEvents, userRole, currentUserId, viewEventDetails, setEditingEvent, setIsCreatingEvent, setEventToDelete, setShowDeleteModal, wishlist, handleWishlistToggle }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {(Array.isArray(mockEvents) ? mockEvents : []).map(event => (
        <div key={event.id} className="bg-white rounded-xl shadow-lg flex flex-col hover:shadow-xl transition-shadow overflow-hidden relative">
           {userRole === 'guest' && (
                <button 
                    onClick={() => handleWishlistToggle(event.id)}
                    className="absolute top-4 right-4 bg-white p-2 rounded-full shadow-md hover:bg-red-100 transition-colors z-10"
                    title={wishlist.includes(event.id) ? 'Remove from Wishlist' : 'Add to Wishlist'}
                >
                    <Heart size={20} className={` ${wishlist.includes(event.id) ? 'text-red-500 fill-current' : 'text-gray-500'}`} />
                </button>
            )}
          <img 
            src={event.image_url ? `http://localhost/event-checkin/uploads/${event.image_url}` : 'https://placehold.co/600x400/6366f1/ffffff?text=EventMags'} 
            alt={event.name} 
            className="w-full h-48 object-cover"
          />
          <div className="p-6 flex flex-col flex-grow">
            <div className="flex-grow cursor-pointer" onClick={() => viewEventDetails(event.id)}>
              <h3 className="text-xl font-bold text-gray-900">{event.name}</h3>
              <p className="text-sm text-gray-500">{event.category}</p>
              <p className="text-lg font-bold mt-2">{parseFloat(event.price) > 0 ? `$${parseFloat(event.price).toFixed(2)}` : 'Free'}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">{event.date ? new Date(event.date).toLocaleDateString() : 'No Date'}</span>
                <span className="text-sm font-medium text-gray-700">{event.venue}</span>
              </div>
            </div>
            {(userRole === 'admin' || (userRole === 'coordinator' && event.coordinator_id == currentUserId)) && (
              <div className="flex flex-col gap-2 mt-4 pt-4 border-t">
                <div className="flex gap-2">
                    <button onClick={() => { setEditingEvent(event); setIsCreatingEvent(true); }} className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-full font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center gap-1">
                      <Edit size={16} /> Edit
                    </button>
                    <button onClick={() => { setEventToDelete(event); setShowDeleteModal(true); }} className="flex-1 bg-red-600 text-white py-2 px-4 rounded-full font-semibold hover:bg-red-700 transition-colors flex items-center justify-center gap-1">
                      <Trash2 size={16} /> Delete
                    </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
);

export default EventList;