import React from 'react';
import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { useData } from '../contexts/DataContext';

const ReviewsPage = () => {
  const { events, feedbacks } = useData();

  // Calculate the average rating for each event
  const eventsWithRatings = events.map(event => {
    const eventFeedbacks = feedbacks.filter(f => f.event_id === event.id);
    if (eventFeedbacks.length === 0) {
      return { ...event, avgRating: 0, reviewCount: 0 };
    }
    const totalRating = eventFeedbacks.reduce((sum, f) => sum + parseFloat(f.rating), 0);
    const avgRating = totalRating / eventFeedbacks.length;
    return { ...event, avgRating, reviewCount: eventFeedbacks.length };
  });

  // Sort events by the highest rating
  const popularEvents = eventsWithRatings.sort((a, b) => b.avgRating - a.avgRating);

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">Popular Events & Reviews</h1>
      <p className="text-gray-600 mb-8">See the events our users love the most.</p>
      
      <div className="space-y-6">
        {popularEvents.length > 0 ? (
          popularEvents.map(event => (
            <div key={event.id} className="bg-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row items-center gap-6 hover:shadow-xl transition-shadow">
              <img
                src={event.image_url ? `http://localhost/event-checkin/uploads/${event.image_url}` : 'https://placehold.co/600x400/818cf8/ffffff?text=Popular'}
                alt={event.name}
                className="w-full md:w-48 h-48 object-cover rounded-lg"
              />
              <div className="flex-grow">
                <h3 className="text-2xl font-bold text-gray-900">{event.name}</h3>
                <div className="flex items-center gap-2 my-2">
                  <Star className={`h-5 w-5 ${event.avgRating > 0 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                  <span className="font-bold text-gray-700">{event.avgRating.toFixed(1)}</span>
                  <span className="text-sm text-gray-500">({event.reviewCount} reviews)</span>
                </div>
                <p className="text-sm text-gray-500">{event.category}</p>
                <p className="text-md text-gray-700 mt-2">Date: {new Date(event.date).toLocaleString()}</p>
                <Link to={`/event-details/${event.id}`} className="mt-4 inline-block px-4 py-2 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors text-sm">
                  View Event
                </Link>
              </div>
            </div>
          ))
        ) : (
          <p>No reviews have been submitted yet.</p>
        )}
      </div>
    </div>
  );
};

export default ReviewsPage;

