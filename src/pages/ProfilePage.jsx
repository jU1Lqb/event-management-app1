import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Card, CardHeader, CardTitle, CardContent } from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

const ProfilePage = () => {
    const { user } = useAuth();

    if (!user) {
        return <LoadingSpinner />;
    }

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">My Profile</h1>
            <Card className="max-w-2xl mx-auto">
                <CardHeader>
                    <CardTitle>User Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <p className="text-sm font-medium text-gray-500">Full Name</p>
                        <p className="text-lg font-semibold text-gray-900">{user.name}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Email</p>
                        <p className="text-lg font-semibold text-gray-900">{user.email}</p>
                    </div>
                    <div>
                        <p className="text-sm font-medium text-gray-500">Role</p>
                        <p className="text-lg font-semibold text-gray-900 capitalize">{user.role}</p>
                    </div>
                     <div>
                        <p className="text-sm font-medium text-gray-500">Account Status</p>
                        <p className={`text-lg font-semibold ${user.isActive == 1 ? 'text-green-600' : 'text-red-600'}`}>
                          {user.isActive == 1 ? 'Active' : 'Inactive'}
                        </p>
                    </div>
                    <button className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-full font-semibold hover:bg-indigo-700 transition-colors">
                        Edit Profile (Coming Soon)
                    </button>
                </CardContent>
            </Card>
        </div>
    );
};

export default ProfilePage;
