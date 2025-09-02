import React, { useContext, useEffect } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from './contexts/AuthContext';
import { DataContext } from './contexts/DataContext';
import { ToastContext } from './contexts/ToastContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import LoadingSpinner from './components/LoadingSpinner';

// Page Imports...
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import Dashboard from './pages/Dashboard';
import EventsPage from './pages/EventsPage';
import BookingsPage from './pages/BookingsPage';
import WishlistPage from './pages/WishlistPage';
import FeedbackPage from './pages/FeedbackPage';
import ReportsPage from './pages/ReportsPage';
import CheckinPage from './pages/CheckinPage';
import PaymentPage from './pages/PaymentPage';
import RegistrationPage from './pages/RegistrationPage';
import ProfilePage from './pages/ProfilePage';
import UserManagementPage from './pages/UserManagementPage';
import AttendancePage from './pages/AttendancePage';
import EventDetailsPage from './pages/EventDetailsPage';
import ReviewsPage from './pages/ReviewsPage';

const ProtectedLayout = () => ( <div className="flex min-h-screen"> <Sidebar /> <main className="flex-1 bg-gray-100"> <Header /> <div className="p-8"> <Outlet /> </div> </main> </div> );

const App = () => {
    const { user, isAuthReady, isLoading: authLoading, fetchUserData } = useContext(AuthContext);
    const { isLoading: dataLoading } = useContext(DataContext);
    const { addToast } = useContext(ToastContext);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        if (isAuthReady) {
            fetchUserData(user, addToast);
        }
    }, [isAuthReady, user, fetchUserData, addToast]);

    useEffect(() => {
        if (isAuthReady && user) {
            const publicRoutes = ['/login', '/signup', '/'];
            if (publicRoutes.includes(location.pathname)) {
                navigate('/dashboard', { replace: true });
            }
        }
    }, [user, isAuthReady, navigate, location.pathname]);

    if (!isAuthReady) {
        return <LoadingSpinner />;
    }

    const isLoading = authLoading || dataLoading;

    return (
        <div className="min-h-screen bg-gray-100 font-sans text-gray-800">
            {isLoading && <LoadingSpinner />}
            <Routes>
                <Route path="/" element={user ? <Navigate to="/dashboard" /> : <LandingPage />} />
                <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
                <Route path="/signup" element={user ? <Navigate to="/dashboard" /> : <SignUpPage />} />
                <Route element={user ? <ProtectedLayout /> : <Navigate to="/login" />}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/events" element={<EventsPage />} />
                    <Route path="/bookings" element={<BookingsPage />} />
                    <Route path="/wishlist" element={<WishlistPage />} />
                    <Route path="/reviews" element={<ReviewsPage />} />
                    <Route path="/feedback" element={<FeedbackPage />} />
                    <Route path="/reports" element={<ReportsPage />} />
                    <Route path="/checkin" element={<CheckinPage />} />
                    <Route path="/payment" element={<PaymentPage />} />
                    <Route path="/register" element={<RegistrationPage />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/user-management" element={<UserManagementPage />} />
                    <Route path="/attendance" element={<AttendancePage />} />
                    <Route path="/event-details/:eventId" element={<EventDetailsPage />} />
                </Route>
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </div>
    );
};
export default App;

