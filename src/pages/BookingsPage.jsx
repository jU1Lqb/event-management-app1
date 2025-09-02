import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useData } from '../contexts/DataContext';
import { CheckCircle, XCircle } from 'lucide-react';
import QRCodeGenerator from '../components/QRCodeGenerator';
import LoadingSpinner from '../components/LoadingSpinner';

const BookingsPage = () => {
  const navigate = useNavigate();
  const { bookings, isLoading } = useData();

  // Ensure bookings is always an array to prevent errors
  const safeBookings = Array.isArray(bookings) ? bookings : [];
  
  // Sort bookings by the event date
  const sortedBookings = [...safeBookings].sort((a, b) => new Date(a.event_date) - new Date(b.event_date));

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <h1 className="text-3xl font-bold mb-6">My Tickets & Bookings</h1>
      {sortedBookings.length > 0 ? (
        <div className="space-y-6">
          {sortedBookings.map(booking => (
            <div key={booking.id} className="bg-white rounded-xl shadow-lg p-6 flex flex-col md:flex-row items-center justify-between gap-6 hover:shadow-xl transition-shadow">
              <div className="flex-grow">
                <h3 className="text-2xl font-bold text-gray-900">{booking.event_name}</h3>
                <p className="text-sm text-gray-500 mt-1">Booking ID: {booking.id}</p>
                <p className="text-md text-gray-700 mt-2">Date: {booking.event_date ? new Date(booking.event_date).toLocaleString() : 'Date not available'}</p>
                <p className={`text-sm font-semibold mt-1 flex items-center gap-1 ${booking.checked_in == 1 ? 'text-green-600' : 'text-yellow-600'}`}>
                  {booking.checked_in == 1 ? <CheckCircle size={16} /> : <XCircle size={16} />}
                  Status: {booking.checked_in == 1 ? 'Checked In' : 'Confirmed'}
                </p>
              </div>
              <div className="flex-shrink-0 p-4 bg-gray-50 rounded-lg border border-gray-200">
                {/* Ensure qr_data exists before trying to generate a QR code */}
                {booking.qr_data ? (
                    <QRCodeGenerator text={booking.qr_data} size={128} />
                ) : (
                    <div style={{ width: 128, height: 128 }} className="flex items-center justify-center bg-gray-200 rounded-lg text-xs text-center p-2">QR Code not available</div>
                )}
                <p className="text-center text-xs text-gray-500 mt-2">Present this to the coordinator</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center p-12 bg-white rounded-xl shadow-lg">
          <p className="text-xl font-semibold text-gray-700">You have no upcoming bookings.</p>
          <button onClick={() => navigate('/events')} className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors">
            Explore Events
          </button>
        </div>
      )}
    </div>
  );
};

export default BookingsPage;
