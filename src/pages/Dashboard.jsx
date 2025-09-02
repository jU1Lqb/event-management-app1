import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useData } from '../contexts/DataContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Ticket, Clock, CheckSquare, Users, CalendarPlus } from 'lucide-react';

// --- Helper function to format dates ---
const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

// --- GUEST DASHBOARD COMPONENT ---
const GuestDashboard = () => {
    const navigate = useNavigate();
    const { bookings } = useAuth();
    const { events } = useData();

    const nextBooking = useMemo(() => {
        const safeBookings = Array.isArray(bookings) ? bookings : [];
        if (safeBookings.length === 0) return null;
        
        const futureBookings = safeBookings
            .map(booking => {
                const event = events.find(e => e.id === booking.event_id);
                return { ...booking, event };
            })
            .filter(booking => booking.event && new Date(booking.event.date) > new Date())
            .sort((a, b) => new Date(a.event.date) - new Date(b.event.date));

        return futureBookings[0] || null;
    }, [bookings, events]);

    const Countdown = ({ date }) => {
        const calculateTimeLeft = () => {
            const difference = +new Date(date) - +new Date();
            let timeLeft = {};
            if (difference > 0) {
                timeLeft = {
                    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
                    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
                };
            }
            return timeLeft;
        };
        const timeLeft = calculateTimeLeft();
        if (!timeLeft.days && !timeLeft.hours) return <span>Event is today!</span>;
        return <span>{timeLeft.days > 0 && `${timeLeft.days}d `}{timeLeft.hours}h until event</span>;
    };
    
    const safeBookings = Array.isArray(bookings) ? bookings : [];

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
            {nextBooking && nextBooking.event ? (
                 <Card className="bg-indigo-600 text-white mb-8 shadow-2xl overflow-hidden">
                     <div className="md:flex">
                        <div className="md:flex-shrink-0">
                            <img className="h-48 w-full object-cover md:w-48" src={nextBooking.event.image_url ? `http://localhost/event-checkin/uploads/${nextBooking.event.image_url}` : 'https://placehold.co/600x400/ffffff/312e81?text=Event'} alt={nextBooking.event.name} />
                        </div>
                        <div className="p-8">
                            <CardDescription className="uppercase tracking-wide text-sm text-indigo-300 font-bold">Your Next Event</CardDescription>
                            <CardTitle className="block mt-1 text-3xl leading-tight font-extrabold text-white">{nextBooking.event.name}</CardTitle>
                            <p className="mt-4 text-indigo-200">{new Date(nextBooking.event.date).toLocaleString()}</p>
                            <div className="mt-4 flex items-center text-indigo-100">
                                <Clock size={16} className="mr-2"/>
                                <Countdown date={nextBooking.event.date} />
                            </div>
                            <button onClick={() => navigate('/bookings')} className="mt-6 w-full md:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-white text-indigo-600 font-bold rounded-full shadow-lg hover:bg-gray-100 transition-transform transform hover:scale-105">
                               <Ticket size={20}/> View My Ticket & QR Code
                           </button>
                        </div>
                     </div>
                 </Card>
            ) : (
                <Card className="mb-8 text-center p-8">
                    <CardTitle>No Upcoming Booked Events</CardTitle>
                    <CardDescription>You haven't booked any future events yet.</CardDescription>
                     <button onClick={() => navigate('/events')} className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors">
                        Explore Events
                    </button>
                </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                 <Card>
                    <CardHeader><CardTitle>Total Bookings</CardTitle></CardHeader>
                    <CardContent><p className="text-4xl font-bold text-indigo-600">{safeBookings.length}</p></CardContent>
                </Card>
                <Card>
                    <CardHeader><CardTitle>Events Attended</CardTitle></CardHeader>
                    <CardContent><p className="text-4xl font-bold text-green-600">{safeBookings.filter(b => b.checked_in == 1).length}</p></CardContent>
                </Card>
            </div>
        </div>
    );
};


// --- COORDINATOR DASHBOARD COMPONENT ---
const CoordinatorDashboard = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { events, allBookings, users } = useData();

    const { nextEvent, lastCheckins } = useMemo(() => {
        const myEvents = events.filter(e => e.coordinator_id == user.id);
        const futureEvents = myEvents
            .filter(event => new Date(event.date) > new Date())
            .sort((a, b) => new Date(a.date) - new Date(b.date));
        
        const event = futureEvents[0] || null;
        if (!event) return { nextEvent: null, lastCheckins: [] };
        
        const eventBookings = allBookings.filter(b => b.event_id === event.id);
        const checkedInBookings = eventBookings
            .filter(b => b.checked_in == 1 && b.check_in_time)
            .sort((a, b) => new Date(b.check_in_time) - new Date(a.check_in_time));
            
        const recentCheckins = checkedInBookings.slice(0, 3).map(booking => {
            const userResult = users.find(u => u.id === booking.user_id);
            return {
                name: userResult ? userResult.name : 'Unknown User',
                time: new Date(booking.check_in_time).toLocaleTimeString()
            };
        });

        return { nextEvent: { ...event, totalBookings: eventBookings.length, checkedInCount: checkedInBookings.length }, lastCheckins: recentCheckins };
    }, [events, allBookings, users, user.id]);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Coordinator Dashboard</h1>
            {nextEvent ? (
                <Card className="mb-8">
                    <CardHeader>
                        <CardDescription>Live Snapshot: Your Next Event</CardDescription>
                        <CardTitle className="text-2xl">{nextEvent.name}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                            <div className="text-center">
                                <p className="text-5xl font-bold text-green-600">{nextEvent.checkedInCount} / {nextEvent.totalBookings}</p>
                                <p className="text-sm text-gray-500">Checked In</p>
                            </div>
                            <div className="md:col-span-2 flex flex-col items-center">
                                <button onClick={() => navigate('/checkin')} className="w-full mb-4 flex items-center justify-center gap-2 px-6 py-3 bg-indigo-600 text-white font-bold rounded-lg shadow-lg hover:bg-indigo-700 transition-colors">
                                    <CheckSquare size={20}/> Go to Check-in Scanner
                                </button>
                                {lastCheckins.length > 0 && (
                                    <div className="w-full text-sm">
                                        <h4 className="font-semibold text-center mb-2">Last 3 Check-ins:</h4>
                                        <ul className="space-y-1 text-gray-600">
                                            {lastCheckins.map((c, i) => (
                                                <li key={i} className="flex justify-between bg-gray-50 p-2 rounded">
                                                    <span>{c.name}</span>
                                                    <span className="font-mono text-xs">{c.time}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            ) : (
                 <Card className="mb-8 text-center p-8">
                    <CardTitle>No Upcoming Events</CardTitle>
                    <CardDescription>You don't have any future events scheduled.</CardDescription>
                </Card>
            )}
        </div>
    );
};

// --- ADMIN DASHBOARD COMPONENT ---
const AdminDashboard = () => {
    const { events, allBookings, users } = useData();

    const { chartData, categoryData, totalRevenue } = useMemo(() => {
        const safeBookings = Array.isArray(allBookings) ? allBookings : [];
        const last30Days = [...Array(30)].map((_, i) => {
            const d = new Date();
            d.setDate(d.getDate() - i);
            return d.toISOString().split('T')[0];
        }).reverse();

        const registrationsPerDay = last30Days.map(date => ({
            date: formatDate(date),
            registrations: safeBookings.filter(b => b.booking_date && b.booking_date.startsWith(date)).length
        }));

        const categories = events.reduce((acc, event) => {
            acc[event.category] = (acc[event.category] || 0) + 1;
            return acc;
        }, {});
        const catData = Object.keys(categories).map(key => ({ name: key, count: categories[key] }));

        const revenue = safeBookings
            .filter(b => b.event_price && parseFloat(b.event_price) > 0)
            .reduce((sum, b) => sum + parseFloat(b.event_price), 0);

        return { chartData: registrationsPerDay, categoryData: catData, totalRevenue: revenue };
    }, [events, allBookings]);
    
    if (typeof ResponsiveContainer === 'undefined') {
        return (
            <div className="text-center p-12 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h3 className="text-xl font-semibold text-yellow-800">Charting Library Not Loaded</h3>
                <p className="text-yellow-700">Please install `recharts` to view admin analytics.</p>
            </div>
        );
    }
    
    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">System Health Overview</h1>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card><CardHeader><CardTitle>Total Revenue</CardTitle></CardHeader><CardContent><p className="text-4xl font-bold text-green-600">${totalRevenue.toFixed(2)}</p></CardContent></Card>
                <Card><CardHeader><CardTitle>Total Users</CardTitle></CardHeader><CardContent><p className="text-4xl font-bold text-indigo-600">{users.length}</p></CardContent></Card>
                <Card><CardHeader><CardTitle>Total Events</CardTitle></CardHeader><CardContent><p className="text-4xl font-bold text-blue-600">{events.length}</p></CardContent></Card>
             </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                <Card>
                    <CardHeader><CardTitle>User Registrations (Last 30 Days)</CardTitle></CardHeader>
                    <CardContent className="h-64"><ResponsiveContainer><LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" /><YAxis allowDecimals={false}/><Tooltip /><Legend /><Line type="monotone" dataKey="registrations" stroke="#4f46e5" strokeWidth={2} /></LineChart></ResponsiveContainer></CardContent>
                </Card>
                 <Card>
                    <CardHeader><CardTitle>Events by Category</CardTitle></CardHeader>
                    <CardContent className="h-64"><ResponsiveContainer><BarChart data={categoryData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false}/><Tooltip /><Bar dataKey="count" fill="#3b82f6" /></BarChart></ResponsiveContainer></CardContent>
                </Card>
            </div>
        </div>
    );
};


// --- MAIN DASHBOARD ROUTER ---
const Dashboard = () => {
    const { user } = useAuth();

    if (user?.role === 'admin') {
        return <AdminDashboard />;
    }
    if (user?.role === 'coordinator') {
        return <CoordinatorDashboard />;
    }
    return <GuestDashboard />;
};

export default Dashboard;

