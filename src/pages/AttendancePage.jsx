import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent } from '../components/Card';

const AttendancePage = ({ navigate, eventId, mockEvents, mockBookings, mockUsers }) => {
    const safeEvents = Array.isArray(mockEvents) ? mockEvents : [];
    const safeBookings = Array.isArray(mockBookings) ? mockBookings : [];
    const safeUsers = Array.isArray(mockUsers) ? mockUsers : [];

    const event = safeEvents.find(e => e.id == eventId);
    const attendees = safeBookings.filter(b => b.event_id == eventId);
    
    if (!event) {
        return (
            <div>
                <h1 className="text-3xl font-bold mb-6">Event Not Found</h1>
                <button onClick={() => navigate('events')} className="text-indigo-600 hover:underline">Return to Events</button>
            </div>
        );
    }

    return (
        <div>
            <button onClick={() => navigate('events')} className="flex items-center gap-2 text-indigo-600 hover:underline mb-4">
                <ArrowLeft size={16} /> Back to Events
            </button>
            <h1 className="text-3xl font-bold mb-2">Attendance for "{event.name}"</h1>
            <p className="text-gray-600 mb-6">Total Registrations: {attendees.length}</p>

            <Card>
                <CardContent>
                    <div className="overflow-x-auto">
                        <table className="min-w-full bg-white">
                            <thead>
                                <tr className="bg-gray-100 border-b">
                                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Attendee Name</th>
                                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Booking ID</th>
                                    <th className="py-3 px-4 text-left text-sm font-semibold text-gray-600">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {attendees.length > 0 ? attendees.map(booking => {
                                    const user = safeUsers.find(u => u.id == booking.user_id);
                                    return (
                                        <tr key={booking.id} className="border-b last:border-b-0 hover:bg-gray-50">
                                            <td className="py-3 px-4 text-gray-800">{user ? user.name : 'Unknown User'}</td>
                                            <td className="py-3 px-4 text-gray-800 font-mono">{booking.id}</td>
                                            <td className="py-3 px-4">
                                                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${booking.checked_in == 1 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                                    {booking.checked_in == 1 ? 'Checked In' : 'Registered'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                }) : (
                                    <tr>
                                        <td colSpan="3" className="text-center py-8 text-gray-500">No one has registered for this event yet.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default AttendancePage;