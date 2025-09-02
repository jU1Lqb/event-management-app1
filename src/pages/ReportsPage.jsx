import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';

// 1. Import context hooks
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';

// 2. Remove props
const ReportsPage = () => {
    // 3. Get data from contexts
    const { userRole, currentUserId } = useAuth();
    const { events, feedbacks, bookings } = useData();

    const eventsToReport = userRole === 'admin' ? events : events.filter(e => e.coordinator_id == currentUserId);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Reports & Analytics</h1>
            {userRole === 'coordinator' && <p className="text-lg text-gray-700 mb-6">Showing reports for events you manage.</p>}
            
            <div className="space-y-8">
                {eventsToReport.map(event => {
                    const eventBookings = bookings.filter(b => b.event_id == event.id);
                    const checkedInCount = eventBookings.filter(b => b.checked_in == 1).length;
                    const engagementRate = eventBookings.length > 0 ? ((checkedInCount / eventBookings.length) * 100).toFixed(0) : 0;
                    const eventFeedbacks = feedbacks.filter(f => f.event_id == event.id);
                    const avgRating = eventFeedbacks.length > 0 ? (eventFeedbacks.reduce((sum, f) => sum + parseFloat(f.rating), 0) / eventFeedbacks.length).toFixed(1) : 'N/A';

                    return (
                        <Card key={event.id}>
                            <CardHeader>
                                <CardTitle>{event.name}</CardTitle>
                                <CardDescription>Held on {event.date ? new Date(event.date).toLocaleDateString() : 'No Date'}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                                    <div>
                                        <p className="text-2xl font-bold text-blue-600">{eventBookings.length}</p>
                                        <p className="text-sm text-gray-500">Registrations</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-green-600">{checkedInCount}</p>
                                        <p className="text-sm text-gray-500">Checked In</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-purple-600">{engagementRate}%</p>
                                        <p className="text-sm text-gray-500">Engagement</p>
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-yellow-600">{avgRating}</p>
                                        <p className="text-sm text-gray-500">Avg. Rating</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
};

export default ReportsPage;
