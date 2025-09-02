import React, { useState } from 'react';
import { Card, CardContent } from '../components/Card';

// Import context hooks
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { useToast } from '../contexts/ToastContext';

const FeedbackPage = () => {
  // Get data from contexts
  const { userRole, currentUserId } = useAuth();
  const { bookings, feedbacks, fetchAllData } = useData();
  const { addToast } = useToast();

  const [selectedEventId, setSelectedEventId] = useState('');
  const [feedbackText, setFeedbackText] = useState('');
  const [rating, setRating] = useState(5);
  const [isLoading, setIsLoading] = useState(false);

  const safeUserBookings = Array.isArray(bookings) ? bookings : [];
  const safeFeedbacks = Array.isArray(feedbacks) ? feedbacks : [];

  const eligibleEventsForFeedback = safeUserBookings.filter(booking => booking.checked_in == 1);

  const handleSubmitFeedback = (e) => {
    e.preventDefault();
    if (!selectedEventId) {
      addToast('Error', 'Please select an event.', 'error');
      return;
    }
    setIsLoading(true);
    const formData = new FormData();
    formData.append('action', 'submit_feedback');
    formData.append('event_id', selectedEventId);
    formData.append('user_id', currentUserId);
    formData.append('rating', rating);
    formData.append('comment', feedbackText);

    fetch('http://localhost/event-checkin/api.php', {
        method: 'POST',
        body: formData,
    })
    .then(res => res.json())
    .then(data => {
        if (data.success) {
            addToast('Success', data.message, 'success');
            fetchAllData();
            setSelectedEventId('');
            setFeedbackText('');
            setRating(5);
        } else {
            addToast('Error', data.message, 'error');
        }
    })
    .catch(err => {
        console.error("Submit feedback error:", err);
        addToast('Connection Error', 'Could not submit feedback.', 'error');
    })
    .finally(() => setIsLoading(false));
  };

  return (
    <div>
      {/* The duplicate Header component that was here has been REMOVED */}
      <h1 className="text-3xl font-bold mb-6">Feedback</h1>

      {userRole === 'guest' && (
        <>
          <h2 className="text-2xl font-bold mb-4">Post Feedback</h2>
          <Card className="mb-8">
            <CardContent>
              {eligibleEventsForFeedback.length > 0 ? (
                <form onSubmit={handleSubmitFeedback} className="space-y-4">
                  <div>
                    <label htmlFor="eventSelect" className="block text-sm font-medium text-gray-700">Select Event</label>
                    <select id="eventSelect" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)} required>
                      <option value="">-- Select an event you attended --</option>
                      {eligibleEventsForFeedback.map(booking => (
                        <option key={booking.id} value={booking.event_id}>
                          {booking.event_name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="rating" className="block text-sm font-medium text-gray-700">Rating (1-5)</label>
                    <input type="number" id="rating" min="1" max="5" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={rating} onChange={(e) => setRating(e.target.value)} required />
                  </div>
                  <div>
                    <label htmlFor="feedback" className="block text-sm font-medium text-gray-700">Your Feedback</label>
                    <textarea id="feedback" rows="4" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={feedbackText} onChange={(e) => setFeedbackText(e.target.value)} required />
                  </div>
                  <button type="submit" className="w-full bg-indigo-600 text-white py-2 px-4 rounded-md font-semibold hover:bg-indigo-700 transition-colors" disabled={isLoading}>
                    {isLoading ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </form>
              ) : (
                <p className="text-center text-gray-600">You need to check in to an event to leave feedback.</p>
              )}
            </CardContent>
          </Card>
        </>
      )}

      <h2 className="text-2xl font-bold mb-4">Recent Feedback from Attendees</h2>
      <div className="space-y-4">
        {safeFeedbacks.length > 0 ? (
          [...safeFeedbacks].reverse().map(feedback => (
            <div key={feedback.id} className="bg-white rounded-xl shadow-lg p-6">
              <div>
                <h3 className="text-lg font-bold">{feedback.event_name}</h3>
                <p className="text-sm text-gray-500 mb-2">By {feedback.user_name} on {new Date(feedback.timestamp).toLocaleDateString()}</p>
                <p className="text-gray-700">"{feedback.comment}"</p>
                <div className="mt-2 text-yellow-500 font-bold">Rating: {feedback.rating}/5</div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-600">No feedback submitted yet.</p>
        )}
      </div>
    </div>
  );
};

export default FeedbackPage;
